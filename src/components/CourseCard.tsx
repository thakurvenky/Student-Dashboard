'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import DynamicIcon from './DynamicIcon';
import { Course } from '@/lib/supabase';

interface CourseCardProps {
  course: Course;
  onClick?: () => void;
}

export default function CourseCard({ course, onClick }: CourseCardProps) {
  const { title, progress, icon_name } = course;

  return (
    <motion.article 
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-card hover:bg-brand-card-hover p-6 flex flex-col justify-between h-full shadow-lg card-glow-hover transition-colors duration-300 min-h-[180px] group cursor-pointer"
    >
      {/* Dynamic gradient mesh mesh-gradient-card */}
      <div className="absolute inset-0 bg-mesh-card opacity-40 pointer-events-none -z-10" />
      
      {/* Background glow behind icon */}
      <div className="absolute -top-12 -left-12 w-32 h-32 bg-brand-blue/5 rounded-full blur-[40px] pointer-events-none -z-10" />

      {/* Top row: Icon and action button */}
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-gray-900/60 border border-brand-border rounded-2xl text-brand-blue group-hover:text-brand-purple group-hover:border-brand-purple/20 transition-all duration-300">
          <DynamicIcon name={icon_name} className="h-6 w-6" />
        </div>
        <div className="p-1.5 rounded-full bg-gray-950/60 border border-brand-border text-gray-500 group-hover:text-white group-hover:border-white/10 transition-all duration-300">
          <ArrowUpRight size={16} />
        </div>
      </div>

      {/* Course Title */}
      <div className="flex-1 mb-6">
        <h3 className="text-base font-bold text-gray-100 group-hover:text-white leading-snug transition-colors line-clamp-2">
          {title}
        </h3>
      </div>

      {/* Bottom row: Progress info and custom animated bar */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-2 text-xs font-semibold">
          <span className="text-gray-500">Progress</span>
          <span className="text-brand-blue group-hover:text-brand-purple transition-colors duration-300">
            {progress}%
          </span>
        </div>
        
        {/* Custom progress track */}
        <div className="w-full h-2 bg-gray-900/80 rounded-full overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            className="h-full bg-gradient-to-r from-brand-blue to-brand-purple rounded-full"
          />
        </div>
      </div>
    </motion.article>
  );
}
