'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, ChevronRight, BarChart3, HelpCircle } from 'lucide-react';

interface ActivityTileProps {
  onOpenWeeklyReport?: () => void;
}

export default function ActivityTile({ onOpenWeeklyReport }: ActivityTileProps) {
  const weeks = 22; // Columns
  const days = 7; // Rows
  
  // Seed the cell data deterministically so it looks realistic
  // We'll generate a grid of levels from 0 to 4
  const generateActivityData = () => {
    const data = [];
    const seedValues = [
      0, 1, 0, 2, 1, 3, 0, 
      0, 0, 1, 2, 4, 1, 0, 
      2, 1, 0, 3, 2, 1, 4, 
      0, 1, 2, 3, 1, 0, 0, 
      1, 2, 0, 4, 3, 2, 1, 
      0, 1, 1, 2, 0, 1, 0,
      3, 4, 1, 2, 3, 1, 0,
      0, 0, 1, 1, 2, 2, 0,
      1, 2, 3, 4, 1, 2, 0,
      0, 1, 2, 2, 1, 0, 3,
      1, 0, 4, 3, 2, 1, 0,
      0, 2, 1, 1, 3, 2, 1
    ];

    for (let w = 0; w < weeks; w++) {
      const weekData = [];
      for (let d = 0; d < days; d++) {
        // Pseudo-random level selector based on week & day index
        const seedIndex = (w * 3 + d * 7) % seedValues.length;
        const level = seedValues[seedIndex];
        
        // Count represents study session count or hours
        const minutes = level === 0 ? 0 : level === 1 ? 15 : level === 2 ? 45 : level === 3 ? 90 : 180;
        
        weekData.push({ level, minutes });
      }
      data.push(weekData);
    }
    return data;
  };

  const activityGrid = generateActivityData();
  const [hoveredCell, setHoveredCell] = useState<{ week: number; day: number; level: number; minutes: number } | null>(null);

  const dayLabels = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

  return (
    <motion.article 
      whileHover={{ scale: 1.015, y: -2 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-card hover:bg-brand-card-hover p-6 flex flex-col justify-between h-full shadow-lg card-glow-hover transition-colors duration-300 min-h-[300px]"
    >
      {/* Background radial gradient glow */}
      <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none -z-10" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-brand-purple/10 text-brand-purple rounded-xl border border-brand-purple/20">
            <Calendar size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Study Consistency</h2>
            <p className="text-xs text-gray-500">Tracked learning sessions & activities</p>
          </div>
        </div>
        <button 
          onClick={onOpenWeeklyReport}
          className="flex items-center gap-1.5 text-xs text-brand-purple font-semibold bg-brand-purple/5 border border-brand-purple/10 px-3 py-1.5 rounded-full hover:bg-brand-purple/10 transition-colors cursor-pointer"
        >
          <span>Weekly Report</span>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Heatmap Grid Section */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="flex gap-2">
          {/* Day Labels */}
          <div className="flex flex-col justify-between py-1 text-[10px] text-gray-600 font-semibold w-7 h-28">
            {dayLabels.map((lbl, idx) => (
              <span key={idx} className="h-3 leading-none flex items-center">{lbl}</span>
            ))}
          </div>

          {/* Grid Container */}
          <div className="flex-1 overflow-x-auto pb-2 scrollbar-none">
            <div className="flex gap-[3px] min-w-max">
              {activityGrid.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]">
                  {week.map((cell, dIdx) => (
                    <div
                      key={dIdx}
                      className={`w-[11px] h-[11px] rounded-[2px] transition-all duration-150 cursor-pointer
                        ${cell.level === 0 ? 'bg-gray-900 border border-white/5 hover:bg-gray-800' : ''}
                        ${cell.level === 1 ? 'bg-indigo-950 hover:bg-indigo-900 shadow-sm shadow-indigo-900/10' : ''}
                        ${cell.level === 2 ? 'bg-indigo-800 hover:bg-indigo-700 shadow-sm shadow-indigo-800/20' : ''}
                        ${cell.level === 3 ? 'bg-brand-blue hover:bg-blue-400 shadow-md shadow-brand-blue/30' : ''}
                        ${cell.level === 4 ? 'bg-brand-purple hover:bg-purple-400 shadow-lg shadow-brand-purple/40' : ''}
                      `}
                      onMouseEnter={() => setHoveredCell({ week: wIdx, day: dIdx, level: cell.level, minutes: cell.minutes })}
                      onMouseLeave={() => setHoveredCell(null)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend & Tooltip info */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500 border-t border-white/5 pt-4">
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <div className="w-2.5 h-2.5 rounded-[1px] bg-gray-900 border border-white/5" />
            <div className="w-2.5 h-2.5 rounded-[1px] bg-indigo-950" />
            <div className="w-2.5 h-2.5 rounded-[1px] bg-indigo-800" />
            <div className="w-2.5 h-2.5 rounded-[1px] bg-brand-blue" />
            <div className="w-2.5 h-2.5 rounded-[1px] bg-brand-purple" />
            <span>More</span>
          </div>

          <div className="h-5 flex items-center">
            {hoveredCell ? (
              <span className="text-gray-300 font-medium">
                {hoveredCell.minutes === 0 ? 'No activity' : `${hoveredCell.minutes} mins of study`}
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[11px]">
                <HelpCircle size={12} /> Hover grid cells to inspect session details
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats Summary Footer */}
      <div className="mt-5 grid grid-cols-3 gap-3 bg-gray-950/30 border border-brand-border/60 rounded-2xl p-3 text-center">
        <div>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Study Hours</div>
          <div className="text-sm font-extrabold text-white">48.2 hrs</div>
        </div>
        <div className="border-x border-brand-border">
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Modules done</div>
          <div className="text-sm font-extrabold text-brand-blue">14</div>
        </div>
        <div>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Consistency</div>
          <div className="text-sm font-extrabold text-brand-purple">94%</div>
        </div>
      </div>
    </motion.article>
  );
}
