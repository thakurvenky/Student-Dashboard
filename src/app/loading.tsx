import React from 'react';
import SkeletonCard from '@/components/SkeletonCard';

export default function Loading() {
  return (
    <div className="min-h-screen bg-brand-bg bg-mesh-main flex flex-col md:flex-row">
      {/* Sidebar Skeleton (Collapsible Layout Mock) */}
      <div className="hidden md:flex flex-col h-screen w-20 lg:w-64 border-r border-brand-border bg-gray-950/60 p-6 space-y-8 flex-shrink-0">
        <div className="h-8 bg-gray-900 rounded-xl animate-pulse" />
        <div className="flex-1 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-gray-900 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-12 bg-gray-900 rounded-xl animate-pulse" />
      </div>

      {/* Main Content Skeleton */}
      <div className="flex-1 min-h-screen flex flex-col">
        {/* Header Skeleton */}
        <header className="h-16 px-6 lg:px-8 border-b border-brand-border flex items-center justify-between bg-brand-bg/50 backdrop-blur-md">
          <div className="w-36 h-4 bg-gray-900 rounded animate-pulse" />
          <div className="w-24 h-4 bg-gray-900 rounded animate-pulse" />
        </header>

        {/* Bento Grid Skeleton */}
        <div className="flex-1 p-6 lg:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {/* Hero Tile Skeleton */}
            <div className="md:col-span-2 h-[220px] rounded-3xl border border-brand-border bg-brand-card/50 p-6 flex flex-col justify-between animate-pulse">
              <div className="space-y-3">
                <div className="h-4 bg-gray-900 rounded w-20" />
                <div className="h-8 bg-gray-900 rounded w-1/2" />
                <div className="h-4 bg-gray-900 rounded w-3/4" />
              </div>
              <div className="h-10 bg-gray-900 rounded-xl w-full" />
            </div>

            {/* Course Card Skeleton 1 */}
            <SkeletonCard />

            {/* Activity Tile Skeleton */}
            <div className="md:col-span-2 h-[300px] rounded-3xl border border-brand-border bg-brand-card/50 p-6 flex flex-col justify-between animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-900 rounded-xl" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 bg-gray-900 rounded w-1/4" />
                  <div className="h-3 bg-gray-900 rounded w-1/3" />
                </div>
              </div>
              <div className="h-28 bg-gray-900/50 rounded-xl w-full my-4" />
              <div className="h-12 bg-gray-900 rounded-xl w-full" />
            </div>

            {/* Course Card Skeleton 2 */}
            <SkeletonCard />

            {/* Course Card Skeleton 3 */}
            <SkeletonCard />

            {/* Course Card Skeleton 4 */}
            <SkeletonCard />
          </div>
        </div>
      </div>
    </div>
  );
}
