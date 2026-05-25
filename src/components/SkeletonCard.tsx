import React from 'react';

export default function SkeletonCard() {
  return (
    <article className="animate-pulse relative overflow-hidden rounded-3xl border border-brand-border bg-brand-card p-6 flex flex-col justify-between h-full min-h-[180px]">
      {/* Top row: Icon placeholder & action placeholder */}
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-gray-900 border border-brand-border/40 rounded-2xl" />
        <div className="w-7 h-7 rounded-full bg-gray-900 border border-brand-border/40" />
      </div>

      {/* Course Title Placeholder */}
      <div className="flex-1 mb-6 space-y-2">
        <div className="h-4 bg-gray-900 rounded-md w-3/4" />
        <div className="h-4 bg-gray-900 rounded-md w-1/2" />
      </div>

      {/* Bottom row: Progress info & bar placeholder */}
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-3 bg-gray-900 rounded-md w-12" />
          <div className="h-3 bg-gray-900 rounded-md w-8" />
        </div>
        <div className="w-full h-2 bg-gray-900/80 rounded-full border border-white/5" />
      </div>
    </article>
  );
}
