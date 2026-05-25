'use client';

import React, { useState, useEffect } from 'react';
import { getSupabaseClient, MOCK_COURSES, Course } from '@/lib/supabase';
import DashboardContainer from '@/components/DashboardContainer';
import Loading from './loading';

export default function Page() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [connectedUrl, setConnectedUrl] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchCourses() {
      // Read custom connection strings from cookies (if configured in UI Settings)
      let customUrl: string | undefined;
      let customKey: string | undefined;

      try {
        if (typeof document !== 'undefined') {
          const cookiesList = document.cookie.split('; ');
          const urlCookie = cookiesList.find(row => row.startsWith('sb_url='));
          const keyCookie = cookiesList.find(row => row.startsWith('sb_key='));
          if (urlCookie) customUrl = decodeURIComponent(urlCookie.split('=')[1]);
          if (keyCookie) customKey = decodeURIComponent(keyCookie.split('=')[1]);
        }
      } catch (err) {
        console.error('Error reading cookies on client:', err);
      }

      // Get Supabase client (using cookies or environment variables)
      const client = getSupabaseClient(customUrl, customKey);

      // If no client can be constructed, fallback to Demo Mode
      if (!client) {
        console.warn('No Supabase credentials configured. Running in local Demo Mode.');
        setCourses(MOCK_COURSES);
        setIsDemoMode(true);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await client
          .from('courses')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) {
          console.error('Supabase query error:', error);
          throw new Error(`Supabase query failed: ${error.message}`);
        }

        const connectedUrlVal = customUrl || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
        const cleanUrl = connectedUrlVal.replace('https://', '').split('.')[0];

        setCourses(data || []);
        setIsDemoMode(false);
        setConnectedUrl(cleanUrl);
      } catch (err: any) {
        console.error('Database connection failure, triggering error state:', err);
        setError(err instanceof Error ? err : new Error(err.message || 'Failed to establish database connection.'));
      } finally {
        setLoading(false);
      }
    }

    fetchCourses();
  }, []);

  // Throw error to be caught by the nearest Next.js error boundary (error.tsx)
  if (error) {
    throw error;
  }

  if (loading) {
    return <Loading />;
  }

  return (
    <DashboardContainer 
      courses={courses || MOCK_COURSES} 
      isDemoMode={isDemoMode} 
      connectedUrl={connectedUrl} 
    />
  );
}
