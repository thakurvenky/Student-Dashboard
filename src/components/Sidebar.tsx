'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  BookOpen, 
  LineChart, 
  Settings, 
  User, 
  Menu,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  activeProfile?: { name: string; email: string; avatarInitials: string };
  onSignOut?: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'analytics', label: 'Activity & Progress', icon: LineChart },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function Sidebar({ currentTab, setCurrentTab, activeProfile, onSignOut, isCollapsed, onToggleCollapse }: SidebarProps) {

  return (
    <>
      {/* Desktop / Tablet Sidebar (Hidden on Mobile) */}
      <nav 
        className={`hidden md:flex flex-col h-screen fixed left-0 top-0 sidebar-glass z-40 transition-all duration-300 border-r border-brand-border
          ${isCollapsed ? 'w-20' : 'w-64'} 
          lg:${isCollapsed ? 'w-20' : 'w-64'} 
          md:w-20 md:items-center md:py-6 lg:items-stretch lg:py-6`}
      >
        {/* Brand Header */}
        <div className={`flex items-center px-4 mb-8 h-10 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-gradient-to-tr from-brand-blue to-brand-purple rounded-xl shadow-lg shadow-brand-blue/20">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-bold text-lg bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent whitespace-nowrap"
              >
                Aether Learn
              </motion.span>
            )}
          </div>
          
          {/* Collapse Toggle Button (Visible only on Desktop > 1024px) */}
          <button 
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg border border-brand-border bg-gray-900/50 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
            aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation Items */}
        <ul className="flex-1 px-3 space-y-1 w-full">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <li key={item.id} className="relative">
                <button
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-colors relative z-10 cursor-pointer
                    ${isActive 
                      ? 'text-white font-semibold' 
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/40'}`}
                >
                  <Icon size={20} className={`${isActive ? 'text-brand-blue' : 'text-gray-400'}`} />
                  
                  {/* Label (Dynamically hidden using conditional rendering to prevent styling precedence bugs) */}
                  {!isCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="transition-all duration-300 lg:inline md:hidden whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}

                  {/* Active highlight background (layoutId animation) */}
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebarIndicator"
                      className="absolute inset-0 bg-gradient-to-r from-brand-blue/10 to-brand-purple/10 border-l-2 border-brand-blue rounded-xl -z-10"
                      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* User Profile Summary */}
        <div className={`p-4 border-t border-brand-border w-full flex items-center justify-between gap-3 overflow-hidden ${isCollapsed ? 'justify-center' : 'justify-start'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-blue to-brand-purple p-[1px]">
                <div className="w-full h-full rounded-full bg-gray-950 flex items-center justify-center text-sm font-semibold text-white">
                  {activeProfile?.avatarInitials || 'JD'}
                </div>
              </div>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-brand-bg rounded-full"></div>
            </div>
            
            {!isCollapsed && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:block md:hidden overflow-hidden"
              >
                <h4 className="text-sm font-semibold text-white whitespace-nowrap truncate max-w-[100px]">{activeProfile?.name || 'Student'}</h4>
                <p className="text-xs text-gray-500 truncate max-w-[100px]">{activeProfile?.email || 'student@aether.edu'}</p>
              </motion.div>
            )}
          </div>

          {!isCollapsed && onSignOut && (
            <button
              onClick={onSignOut}
              className="lg:block md:hidden text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer"
              title="Sign Out"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Navigation Bar (Visible only on Mobile < 768px) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 mobile-nav-glass border-t border-brand-border z-50 flex items-center justify-around px-4">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className="flex flex-col items-center justify-center flex-1 py-2 relative h-full cursor-pointer"
              aria-label={item.label}
            >
              <Icon size={20} className={`${isActive ? 'text-brand-blue' : 'text-gray-400'}`} />
              <span className={`text-[10px] mt-1 font-medium ${isActive ? 'text-white font-semibold' : 'text-gray-500'}`}>
                {item.label.split(' ')[0]}
              </span>

              {/* Active indicator dot */}
              {isActive && (
                <motion.div
                  layoutId="activeMobileIndicator"
                  className="absolute top-1 w-1 h-1 bg-brand-blue rounded-full"
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
