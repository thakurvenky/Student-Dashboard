import { createClient } from '@supabase/supabase-js';

export interface Course {
  id: string;
  title: string;
  progress: number;
  icon_name: string;
  created_at: string;
}

// Helper to create client dynamically based on environment or user credentials
export function getSupabaseClient(customUrl?: string, customKey?: string) {
  const url = customUrl || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = customKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key) {
    try {
      return createClient(url, key, {
        auth: {
          persistSession: false
        }
      });
    } catch (e) {
      console.error("Failed to construct Supabase client:", e);
      return null;
    }
  }
  return null;
}

// Static client initialized from env
export const supabase = getSupabaseClient();

export const MOCK_COURSES: Course[] = [
  {
    id: '1',
    title: 'Advanced React Patterns & Render Optimization',
    progress: 78,
    icon_name: 'Code2',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Next.js Production Architecture & Server Components',
    progress: 45,
    icon_name: 'Globe',
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Framer Motion Masterclass: Fluid Web Animations',
    progress: 90,
    icon_name: 'Sparkles',
    created_at: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Database Design & PostgreSQL Performance Tuning',
    progress: 15,
    icon_name: 'Database',
    created_at: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'TypeScript Deep Dive: Advanced Type Systems & Utility Types',
    progress: 60,
    icon_name: 'Cpu',
    created_at: new Date().toISOString(),
  },
  {
    id: '6',
    title: 'Tailwind CSS Utility-First Mastery & Design Systems',
    progress: 30,
    icon_name: 'Layers',
    created_at: new Date().toISOString(),
  },
  {
    id: '7',
    title: 'Node.js Scalable Backend Systems & APIs',
    progress: 10,
    icon_name: 'Server',
    created_at: new Date().toISOString(),
  },
  {
    id: '8',
    title: 'DevOps & Docker Containerization for Developers',
    progress: 0,
    icon_name: 'Terminal',
    created_at: new Date().toISOString(),
  },
];
