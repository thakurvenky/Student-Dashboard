'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Award, BookOpen, Clock } from 'lucide-react';

interface HeroTileProps {
  name: string;
  streak: number;
}

export default function HeroTile({ name, streak }: HeroTileProps) {
  // 7 days of the week for the streak visualization
  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const activeDays = [true, true, true, true, true, true, false]; // Streak up to Saturday

  return (
    <article className="relative overflow-hidden rounded-3xl border border-brand-border bg-mesh-hero p-6 lg:p-8 flex flex-col justify-between shadow-2xl h-full card-glow-hover min-h-[220px]">
      {/* Background radial gradient glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/10 blur-[80px] rounded-full pointer-events-none -z-10" />
      
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        {/* Welcome Text */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-blue/15 text-brand-blue border border-brand-blue/20">
              Pro Member
            </span>
            <span className="text-gray-400 text-xs flex items-center gap-1">
              <Clock size={12} /> Last active: 2 hours ago
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
            Welcome back, <span className="bg-gradient-to-r from-brand-blue via-indigo-400 to-brand-purple bg-clip-text text-transparent">{name}</span>!
          </h1>
          <p className="text-gray-400 text-sm max-w-md leading-relaxed">
            You're making incredible progress. Complete your daily lesson to maintain your streak and claim this week's reward badge.
          </p>
        </div>

        {/* Streak Indicator Widget */}
        <div className="flex items-center gap-4 bg-gray-950/40 backdrop-blur-md border border-brand-border p-4 rounded-2xl self-stretch md:self-auto justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20 animate-pulse">
              <Flame size={24} className="fill-amber-500/20" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{streak} Days</div>
              <div className="text-xs text-gray-400">Daily Learn Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* Week Progress Bar & Fast Stats */}
      <div className="mt-6 pt-6 border-t border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Weekly Day Tracker */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 mr-2 font-medium">This Week</span>
          <div className="flex gap-1.5">
            {daysOfWeek.map((day, index) => {
              const active = activeDays[index];
              const isToday = index === 5; // Saturday (index 5)
              
              return (
                <div key={index} className="flex flex-col items-center gap-1">
                  <div 
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-300
                      ${active 
                        ? 'bg-gradient-to-tr from-brand-blue to-brand-purple text-white shadow-md shadow-brand-blue/20' 
                        : isToday 
                          ? 'border border-brand-blue/50 text-brand-blue bg-brand-blue/5' 
                          : 'bg-gray-900 text-gray-500 border border-white/5'}`}
                  >
                    {day}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stat Pills */}
        <div className="flex gap-4">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Award size={14} className="text-brand-purple" />
            <span><strong>2400</strong> XP</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <BookOpen size={14} className="text-brand-blue" />
            <span><strong>3/4</strong> Active Courses</span>
          </div>
        </div>
      </div>
    </article>
  );
}
