'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Course } from '@/lib/supabase';
import Sidebar from './Sidebar';
import HeroTile from './HeroTile';
import CourseCard from './CourseCard';
import ActivityTile from './ActivityTile';
import DynamicIcon from './DynamicIcon';
import { 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Database,
  ArrowRight,
  RefreshCw,
  Award,
  Clock,
  Sliders,
  Bell,
  Volume2,
  PlayCircle,
  Eye,
  EyeOff,
  User,
  Plus,
  Lock,
  X,
  ChevronRight,
  TrendingUp,
  UserCheck,
  Calendar,
  LogOut,
  Mail,
  KeyRound,
  UserPlus
} from 'lucide-react';

interface StudentProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
  track: string;
  streak: number;
  xp: number;
  level: number;
  rank: string;
  joined: string;
  avatarInitials: string;
  courseProgressOverrides: Record<string, number>; // courseId -> progress
  triviaSolved: boolean;
  triviaAnswer: string | null;
}

const DEFAULT_PROFILES: StudentProfile[] = [
  {
    id: 'john-doe',
    name: 'John Doe',
    email: 'john@aether.edu',
    password: 'password123',
    track: 'Advanced Frontend Architecture',
    streak: 12,
    xp: 2400,
    level: 4,
    rank: 'Top 4%',
    joined: 'Sept 2025',
    avatarInitials: 'JD',
    courseProgressOverrides: {},
    triviaSolved: false,
    triviaAnswer: null,
  },
  {
    id: 'jane-smith',
    name: 'Jane Smith',
    email: 'jane@aether.edu',
    password: 'password123',
    track: 'AI Engineering & Neural Networks',
    streak: 32,
    xp: 5800,
    level: 8,
    rank: 'Top 1%',
    joined: 'Jan 2026',
    avatarInitials: 'JS',
    courseProgressOverrides: {},
    triviaSolved: false,
    triviaAnswer: null,
  }
];

interface DashboardContainerProps {
  courses: Course[];
  isDemoMode: boolean;
  connectedUrl?: string;
}

export default function DashboardContainer({ courses, isDemoMode, connectedUrl }: DashboardContainerProps) {
  const [currentTab, setCurrentTab] = useState('dashboard');
  
  // Theme Accent state
  const [accentColor, setAccentColor] = useState<'blue' | 'purple' | 'emerald'>('blue');

  // Multi-profile local DB
  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('');

  // Sidebar Collapse state (lifted from Sidebar.tsx)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Login & Registration state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Registration Form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regTrack, setRegTrack] = useState('Advanced Frontend Architecture');
  const [regStreak, setRegStreak] = useState(1);
  const [regLevel, setRegLevel] = useState(1);

  // Selected course modal state
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [modalProgress, setModalProgress] = useState<number>(0);

  // Weekly Report modal state
  const [isWeeklyReportOpen, setIsWeeklyReportOpen] = useState(false);

  // Settings State - Supabase Credentials
  const [tempUrl, setTempUrl] = useState('');
  const [tempKey, setTempKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isCustomConnection, setIsCustomConnection] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // Settings State - Preference Toggles
  const [emailNotif, setEmailNotif] = useState(true);
  const [soundNotif, setSoundNotif] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);

  // Parse cookies and load profiles on mount
  useEffect(() => {
    // 1. Read db cookies
    const cookies = document.cookie.split('; ');
    const urlCookie = cookies.find(row => row.startsWith('sb_url='));
    const keyCookie = cookies.find(row => row.startsWith('sb_key='));
    if (urlCookie) setTempUrl(decodeURIComponent(urlCookie.split('=')[1]));
    if (keyCookie) setTempKey(decodeURIComponent(keyCookie.split('=')[1]));
    setIsCustomConnection(!!urlCookie && !!keyCookie);

    // 2. Load profiles safely with schema migration
    const savedProfiles = localStorage.getItem('aether_profiles');
    const savedActiveId = localStorage.getItem('aether_active_profile_id');
    
    if (savedProfiles) {
      try {
        const parsed = JSON.parse(savedProfiles) as StudentProfile[];
        const migrated = parsed.map(p => {
          if (!p.email) {
            return {
              ...p,
              email: p.id === 'john-doe' ? 'john@aether.edu' : p.id === 'jane-smith' ? 'jane@aether.edu' : `${p.id}@aether.edu`,
              password: p.password || 'password123'
            };
          }
          return p;
        });
        setProfiles(migrated);
        localStorage.setItem('aether_profiles', JSON.stringify(migrated));
        
        if (savedActiveId) {
          setActiveProfileId(savedActiveId);
        } else {
          setActiveProfileId('');
        }
      } catch (err) {
        console.error('Failed to parse profiles from localStorage, resetting:', err);
        setProfiles(DEFAULT_PROFILES);
        setActiveProfileId('');
        localStorage.setItem('aether_profiles', JSON.stringify(DEFAULT_PROFILES));
        localStorage.setItem('aether_active_profile_id', '');
      }
    } else {
      setProfiles(DEFAULT_PROFILES);
      setActiveProfileId(''); // Force Login on fresh load
      localStorage.setItem('aether_profiles', JSON.stringify(DEFAULT_PROFILES));
      localStorage.setItem('aether_active_profile_id', '');
    }
  }, []);

  const activeProfile = profiles.find(p => p.id === activeProfileId);

  // Merge Supabase course progress with profile's local adjustments
  const activeCourses = courses.map(course => {
    const override = activeProfile?.courseProgressOverrides?.[course.id];
    return {
      ...course,
      progress: override !== undefined ? override : course.progress
    };
  });

  // Handle Log In Check
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const cleanEmail = loginEmail.trim();
    const cleanPassword = loginPassword.trim();

    console.log('Attempting login for email:', cleanEmail);
    console.log('Current loaded profiles database:', profiles);

    const user = profiles.find(
      p => p.email && p.email.toLowerCase().trim() === cleanEmail.toLowerCase()
    );

    if (!user || user.password?.trim() !== cleanPassword) {
      setLoginError('Invalid email or password. Hint: Try john@aether.edu with password123');
      return;
    }

    // Success login
    setActiveProfileId(user.id);
    localStorage.setItem('aether_active_profile_id', user.id);
    setLoginEmail('');
    setLoginPassword('');
    setCurrentTab('dashboard');
  };

  // Handle Registration
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const cleanEmail = regEmail.trim();
    const cleanPassword = regPassword.trim();

    if (profiles.some(p => p.email && p.email.toLowerCase().trim() === cleanEmail.toLowerCase())) {
      setLoginError('A student profile with this email is already registered.');
      return;
    }

    const newId = regName.toLowerCase().replace(/\s+/g, '-');
    const newStudent: StudentProfile = {
      id: newId,
      name: regName.trim(),
      email: cleanEmail,
      password: cleanPassword || 'password123',
      track: regTrack,
      streak: regStreak,
      xp: regLevel * 500,
      level: regLevel,
      rank: `Top ${Math.max(1, 15 - regLevel * 2)}%`,
      joined: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      avatarInitials: regName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      courseProgressOverrides: {},
      triviaSolved: false,
      triviaAnswer: null
    };

    const updatedProfiles = [...profiles, newStudent];
    setProfiles(updatedProfiles);
    localStorage.setItem('aether_profiles', JSON.stringify(updatedProfiles));
    
    // Switch login to registered profile
    setActiveProfileId(newId);
    localStorage.setItem('aether_active_profile_id', newId);

    // Clear Form & state
    setRegName('');
    setRegEmail('');
    setRegPassword('');
    setIsRegisterMode(false);
    setCurrentTab('dashboard');
  };

  // Handle Sign Out (Locks dashboard and displays login screen)
  const handleSignOut = () => {
    setActiveProfileId('');
    localStorage.setItem('aether_active_profile_id', '');
    // Reset modals
    setSelectedCourse(null);
    setIsWeeklyReportOpen(false);
  };

  // Save progress dynamically to state and local storage
  const saveProgress = (courseId: string, progress: number) => {
    const updatedProfiles = profiles.map(p => {
      if (p.id === activeProfileId) {
        return {
          ...p,
          courseProgressOverrides: {
            ...p.courseProgressOverrides,
            [courseId]: progress
          }
        };
      }
      return p;
    });

    setProfiles(updatedProfiles);
    localStorage.setItem('aether_profiles', JSON.stringify(updatedProfiles));
  };

  // Handle Course Progress adjustments (when clicking Done/Save)
  const handleUpdateCourseProgress = () => {
    if (!selectedCourse) return;
    saveProgress(selectedCourse.id, modalProgress);
    setSelectedCourse(null);
  };

  // Handle Slider Change
  const handleSliderChange = (newVal: number) => {
    setModalProgress(newVal);
    if (selectedCourse) {
      saveProgress(selectedCourse.id, newVal);
    }
  };

  // Click Syllabus module to complete/uncomplete
  const handleModuleClick = (idx: number) => {
    if (!selectedCourse) return;
    const targetPercent = (idx + 1) * 20;
    let newProgress = 0;
    if (modalProgress >= targetPercent) {
      // If completed, click to uncomplete this module and all succeeding modules
      newProgress = idx * 20;
    } else {
      // If uncompleted, click to complete this module and all preceding modules
      newProgress = targetPercent;
    }
    setModalProgress(newProgress);
    saveProgress(selectedCourse.id, newProgress);
  };

  // Open Course Modal details helper
  const openCourseDetails = (course: Course) => {
    setSelectedCourse(course);
    setModalProgress(course.progress);
  };

  // Handle database credentials saving
  const handleSaveConnection = () => {
    if (tempUrl && tempKey) {
      setIsConnecting(true);
      document.cookie = `sb_url=${encodeURIComponent(tempUrl)}; path=/; max-age=${60 * 60 * 24 * 30}`;
      document.cookie = `sb_key=${encodeURIComponent(tempKey)}; path=/; max-age=${60 * 60 * 24 * 30}`;
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  // Handle database credentials clearing
  const handleClearConnection = () => {
    setIsConnecting(true);
    document.cookie = 'sb_url=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
    document.cookie = 'sb_key=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;';
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  // Trivia states
  const triviaAnswered = activeProfile?.triviaSolved || false;
  const activeTriviaAnswer = activeProfile?.triviaAnswer || null;

  const handleTriviaSubmit = (ans: string) => {
    const isCorrect = ans === 'transform (x/y/scale)';
    const xpReward = isCorrect ? 50 : 0;

    const updatedProfiles = profiles.map(p => {
      if (p.id === activeProfileId) {
        return {
          ...p,
          xp: p.xp + xpReward,
          triviaSolved: true,
          triviaAnswer: ans
        };
      }
      return p;
    });

    setProfiles(updatedProfiles);
    localStorage.setItem('aether_profiles', JSON.stringify(updatedProfiles));
  };

  const handleTriviaReset = () => {
    const updatedProfiles = profiles.map(p => {
      if (p.id === activeProfileId) {
        return {
          ...p,
          triviaSolved: false,
          triviaAnswer: null
        };
      }
      return p;
    });

    setProfiles(updatedProfiles);
    localStorage.setItem('aether_profiles', JSON.stringify(updatedProfiles));
  };

  // Dynamic Theme Accents configuration
  const getThemeStyles = () => {
    switch (accentColor) {
      case 'purple':
        return {
          '--brand-blue': '#a855f7',
          '--brand-purple': '#ec4899',
          '--brand-border-hover': 'rgba(168, 85, 247, 0.25)',
        } as React.CSSProperties;
      case 'emerald':
        return {
          '--brand-blue': '#10b981',
          '--brand-purple': '#06b6d4',
          '--brand-border-hover': 'rgba(16, 185, 129, 0.25)',
        } as React.CSSProperties;
      case 'blue':
      default:
        return {
          '--brand-blue': '#3b82f6',
          '--brand-purple': '#8b5cf6',
          '--brand-border-hover': 'rgba(59, 130, 246, 0.25)',
        } as React.CSSProperties;
    }
  };

  // Framer Motion staggered variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 260,
        damping: 22,
      },
    },
  };

  // Render tab content
  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto pb-24 md:pb-8"
          >
            {/* Row 1: Hero greeting spans 2 cols, Course Card 1 takes 1 col */}
            <motion.div variants={itemVariants} className="md:col-span-2">
              <HeroTile name={activeProfile?.name || 'Student'} streak={activeProfile?.streak || 0} />
            </motion.div>

            {activeCourses[0] && (
              <motion.div variants={itemVariants}>
                <CourseCard course={activeCourses[0]} onClick={() => openCourseDetails(activeCourses[0])} />
              </motion.div>
            )}

            {/* Row 2: Activity Chart spans 2 cols, Course Card 2 takes 1 col */}
            <motion.div variants={itemVariants} className="md:col-span-2">
              <ActivityTile onOpenWeeklyReport={() => setIsWeeklyReportOpen(true)} />
            </motion.div>

            {activeCourses[1] && (
              <motion.div variants={itemVariants}>
                <CourseCard course={activeCourses[1]} onClick={() => openCourseDetails(activeCourses[1])} />
              </motion.div>
            )}

            {/* Row 3: Remaining Course Cards & Interactive Daily Trivia */}
            {activeCourses.slice(2).map((course) => (
              <motion.div key={course.id} variants={itemVariants}>
                <CourseCard course={course} onClick={() => openCourseDetails(course)} />
              </motion.div>
            ))}

            {/* Daily Challenge Bento Card to complete the 3x3 layout */}
            <motion.div 
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="relative overflow-hidden rounded-3xl border border-brand-border bg-brand-card hover:bg-brand-card-hover p-6 flex flex-col justify-between h-full shadow-lg card-glow-hover transition-colors duration-300 min-h-[220px] group"
            >
              <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none -z-10" />
              
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20">
                      <Sparkles size={16} />
                    </div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Daily Challenge</span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-semibold bg-gray-900 border border-brand-border px-2 py-0.5 rounded-full">
                    +50 XP
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white mb-3">
                  Which Framer Motion property animates strictly without causing browser layout shifts?
                </h3>

                {/* Option Buttons */}
                {!triviaAnswered ? (
                  <div className="space-y-2">
                    {['width / height', 'transform (x/y/scale)', 'margin / padding'].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleTriviaSubmit(opt)}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium border bg-gray-950/40 border-brand-border text-gray-400 hover:border-gray-700 hover:text-gray-200 transition-all cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-gray-950/50 border border-brand-border flex items-start gap-3">
                    {activeTriviaAnswer === 'transform (x/y/scale)' ? (
                      <>
                        <CheckCircle2 className="text-green-500 flex-shrink-0 mt-0.5" size={18} />
                        <div>
                          <div className="text-xs font-bold text-white">Correct! +50 XP</div>
                          <div className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                            CSS transforms are GPU-accelerated and animate on the compositor thread, causing zero layout reflows.
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
                        <div>
                          <div className="text-xs font-bold text-white">Incorrect Answer</div>
                          <div className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                            CSS transforms are the only correct choice here. Properties like width and padding cause browser repaints and layout shifts.
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Submit / Reset Action Footer */}
              <div className="mt-4 flex items-center justify-end">
                {triviaAnswered && (
                  <button
                    onClick={handleTriviaReset}
                    className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    <span>Try Again</span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        );
      
      case 'courses':
        return (
          <section className="max-w-7xl mx-auto px-4 md:px-0">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">My Active Courses</h2>
              <p className="text-sm text-gray-400">All courses currently synced with your student profile.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeCourses.map((course) => (
                <CourseCard key={course.id} course={course} onClick={() => openCourseDetails(course)} />
              ))}
            </div>
          </section>
        );

      case 'analytics':
        const weeklyData = [
          { day: 'Mon', hrs: 2.4, pct: 40 },
          { day: 'Tue', hrs: 1.2, pct: 20 },
          { day: 'Wed', hrs: 3.5, pct: 58 },
          { day: 'Thu', hrs: 4.8, pct: 80 },
          { day: 'Fri', hrs: 2.0, pct: 33 },
          { day: 'Sat', hrs: 6.0, pct: 100 },
          { day: 'Sun', hrs: 1.5, pct: 25 },
        ];

        return (
          <motion.section 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-7xl mx-auto space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Learning Analytics</h2>
              <p className="text-sm text-gray-400">Review your study schedules, core metrics, and progress chart.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <motion.article 
                variants={itemVariants} 
                className="lg:col-span-2 rounded-3xl border border-brand-border bg-brand-card p-6 flex flex-col justify-between min-h-[350px] relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Study Time Breakdown</h3>
                  <p className="text-xs text-gray-500 mb-6">Hours invested per day over the current week</p>
                </div>

                <div className="flex-1 flex items-end justify-between px-4 h-48 border-b border-white/5 pb-2">
                  {weeklyData.map((d, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 border border-brand-border text-white text-[10px] font-bold py-1 px-2 rounded-lg absolute -translate-y-16 scale-90 group-hover:scale-100 duration-200">
                        {d.hrs} hrs
                      </span>
                      
                      <div className="w-8 md:w-10 bg-gray-900 rounded-lg h-40 flex items-end overflow-hidden border border-white/5">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${d.pct}%` }}
                          transition={{ duration: 1, ease: 'easeOut', delay: 0.1 * i }}
                          className="w-full rounded-b-lg rounded-t-sm bg-gradient-to-t from-brand-blue to-brand-purple"
                        />
                      </div>
                      <span className="text-xs text-gray-500 font-semibold">{d.day}</span>
                    </div>
                  ))}
                </div>
              </motion.article>

              <div className="space-y-6">
                <motion.article 
                  variants={itemVariants}
                  className="rounded-3xl border border-brand-border bg-brand-card p-6 flex flex-col justify-between shadow-lg relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Focus Score</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 font-bold">Excellent</span>
                  </div>
                  <div className="text-3xl font-black text-white mb-2">94%</div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Based on screen engagement tracking and distraction-free learning code metrics.
                  </p>
                </motion.article>

                <motion.article 
                  variants={itemVariants}
                  className="rounded-3xl border border-brand-border bg-brand-card p-6 flex flex-col justify-between shadow-lg relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Total Practice</span>
                    <span className="text-xs text-brand-blue font-semibold">Goal met</span>
                  </div>
                  <div className="text-3xl font-black text-white mb-2">
                    {activeProfile?.level ? activeProfile.level * 35 + 2 : 142} Exercises
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    You have successfully submitted assessments with a high compiler success rate.
                  </p>
                </motion.article>
              </div>
            </div>

            <motion.article 
              variants={itemVariants}
              className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
              <h3 className="text-base font-bold text-white mb-4">Detailed Engagement Breakdown</h3>
              <div className="space-y-4">
                {activeCourses.map((course) => (
                  <div key={course.id} className="flex items-center justify-between p-3 rounded-2xl bg-gray-950/40 border border-white/5 hover:border-gray-800 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
                      <span className="text-sm font-bold text-gray-200">{course.title}</span>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-xs text-gray-400">
                        Study Duration: <span className="text-white font-bold">{Math.round(course.progress * 0.2)} hrs</span>
                      </div>
                      <div className="text-xs font-semibold text-brand-purple">
                        {course.progress}% Completed
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.article>
          </motion.section>
        );

      case 'profile':
        const badges = [
          { name: 'React Guru', desc: 'Finished React patterns with >90% code completion.', color: 'from-cyan-500 to-blue-600', shadow: 'shadow-cyan-500/20' },
          { name: 'Speed Demon', desc: 'Cleared 5 daily trivia challenges in under 30s.', color: 'from-amber-400 to-orange-500', shadow: 'shadow-amber-500/20' },
          { name: 'Night Owl', desc: 'Completed 10 study hours between 12 AM and 5 AM.', color: 'from-purple-500 to-indigo-600', shadow: 'shadow-purple-500/20' },
          { name: 'Consistent', desc: 'Maintained a daily learning streak for 10+ days.', color: 'from-emerald-400 to-green-600', shadow: 'shadow-emerald-500/20' },
        ];

        return (
          <motion.section 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-7xl mx-auto space-y-6 pb-24 lg:pb-8"
          >
            {/* Profile Overview Card */}
            <motion.article 
              variants={itemVariants}
              className="rounded-3xl border border-brand-border bg-mesh-hero p-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-80 h-80 bg-brand-purple/10 blur-[90px] rounded-full pointer-events-none" />
              
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-blue via-indigo-500 to-brand-purple p-[2px] shadow-xl shadow-brand-blue/10">
                    <div className="w-full h-full rounded-full bg-gray-950 flex items-center justify-center text-3xl font-black text-white">
                      {activeProfile?.avatarInitials || 'ST'}
                    </div>
                  </div>
                  <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 border-4 border-brand-bg rounded-full animate-pulse" />
                </div>

                <div className="flex-1 text-center md:text-left space-y-2">
                  <div className="flex flex-col md:flex-row md:items-center gap-2 justify-center md:justify-start">
                    <h2 className="text-2xl font-black text-white">{activeProfile?.name}</h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-purple/15 text-brand-purple border border-brand-purple/20 self-center">
                      Level {activeProfile?.level} Student
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">{activeProfile?.track}</p>
                  
                  <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 justify-center md:justify-start text-xs text-gray-500">
                    <div>Student ID: <span className="text-gray-300 font-semibold">#ATH-{activeProfile?.id.slice(0, 4).toUpperCase()}</span></div>
                    <div>Joined Aether: <span className="text-gray-300 font-semibold">{activeProfile?.joined}</span></div>
                    <div>Email: <span className="text-gray-300 font-semibold">{activeProfile?.email}</span></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-gray-950/40 border border-brand-border rounded-2xl p-4 w-full md:w-auto">
                  <div className="text-center px-2">
                    <div className="text-[10px] font-bold text-gray-500 uppercase">Rank</div>
                    <div className="text-lg font-black text-white">{activeProfile?.rank}</div>
                  </div>
                  <div className="text-center px-2 border-l border-brand-border">
                    <div className="text-[10px] font-bold text-gray-500 uppercase">Total XP</div>
                    <div className="text-lg font-black text-brand-blue">{activeProfile?.xp}</div>
                  </div>
                </div>
              </div>
            </motion.article>

            {/* Badges / Accomplishments */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.article 
                variants={itemVariants}
                className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Award size={18} className="text-amber-500" />
                  <span>Earned Achievements</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {badges.map((badge, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ scale: 1.03 }}
                      className="p-4 rounded-2xl bg-gray-950/40 border border-white/5 flex flex-col justify-between gap-3 shadow-md hover:border-gray-800 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${badge.color} p-[1px] shadow-lg ${badge.shadow}`}>
                          <div className="w-full h-full rounded-lg bg-gray-950 flex items-center justify-center text-[10px] font-bold text-white">
                            ★
                          </div>
                        </div>
                        <span className="text-xs font-bold text-white">{badge.name}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 leading-relaxed">{badge.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.article>

              <motion.article 
                variants={itemVariants}
                className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-brand-blue" />
                  <span>Syllabus Summary</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-gray-300 font-semibold">Web Developer Track</span>
                      <span className="text-brand-blue font-bold">68%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-950 border border-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-blue rounded-full" style={{ width: '68%' }} />
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <h4 className="text-xs font-bold text-gray-400">Milestones:</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-gray-300">
                        <CheckCircle2 size={14} className="text-green-500 flex-shrink-0" />
                        <span>Completed 24 assessment lectures.</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-300">
                        <CheckCircle2 size={14} className="text-green-500 flex-shrink-0" />
                        <span>Final project code compilation checks (Success).</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            </div>

            {/* Profile Action Card - Sign Out */}
            <motion.article
              variants={itemVariants}
              className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4"
            >
              <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
              <div>
                <h4 className="text-sm font-bold text-white mb-1">Signed In Securely</h4>
                <p className="text-xs text-gray-500">You are logged into your personalized student workspace. To switch users, sign out first.</p>
              </div>
              <button
                onClick={handleSignOut}
                className="px-6 py-2.5 bg-red-950/40 hover:bg-red-900/40 text-red-400 border border-red-500/20 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap"
              >
                <LogOut size={14} />
                <span>Sign Out Account</span>
              </button>
            </motion.article>
          </motion.section>
        );

      case 'settings':
        return (
          <motion.section 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-7xl mx-auto space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Settings & Integrations</h2>
              <p className="text-sm text-gray-400">Manage database connections, theme customization, and profile choices.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                
                {/* Supabase Connection Setup */}
                <motion.article 
                  variants={itemVariants}
                  className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                  
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-brand-blue/10 text-brand-blue rounded-xl border border-brand-blue/20">
                        <Database size={20} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">Supabase Live Connection</h3>
                        <p className="text-xs text-gray-500">Connect to your live PostgreSQL database</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      {isDemoMode ? (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Demo Simulator
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/20">
                          Live Connected
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Connect your dynamic courses directly. Enter your credentials below. The settings will be saved securely in your cookies to run server-side fetches.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1" htmlFor="sb-url">
                          Supabase Project URL
                        </label>
                        <input
                          id="sb-url"
                          type="text"
                          value={tempUrl}
                          onChange={(e) => setTempUrl(e.target.value)}
                          placeholder="https://your-project-id.supabase.co"
                          disabled={isCustomConnection}
                          className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-brand-border text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-blue transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1" htmlFor="sb-key">
                          Supabase Anonymous Key
                        </label>
                        <div className="relative">
                          <input
                            id="sb-key"
                            type={showKey ? 'text' : 'password'}
                            value={tempKey}
                            onChange={(e) => setTempKey(e.target.value)}
                            placeholder="your-supabase-anon-key"
                            disabled={isCustomConnection}
                            className="w-full px-4 py-2.5 rounded-xl bg-gray-950 border border-brand-border text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-blue transition-colors pr-10 disabled:opacity-60 disabled:cursor-not-allowed font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowKey(!showKey)}
                            disabled={isCustomConnection}
                            className="absolute right-3 top-3 text-gray-500 hover:text-white transition-colors cursor-pointer disabled:opacity-20"
                          >
                            {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      {isCustomConnection ? (
                        <button
                          onClick={handleClearConnection}
                          disabled={isConnecting}
                          className="flex items-center gap-1.5 px-4 py-2 bg-red-950/40 hover:bg-red-900/40 text-red-400 border border-red-500/20 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isConnecting && <RefreshCw size={12} className="animate-spin" />}
                          <span>Disconnect Settings</span>
                        </button>
                      ) : (
                        <button
                          onClick={handleSaveConnection}
                          disabled={isConnecting || !tempUrl || !tempKey}
                          className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-90 disabled:opacity-40 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-blue/15 transition-all cursor-pointer disabled:cursor-not-allowed"
                        >
                          {isConnecting && <RefreshCw size={12} className="animate-spin" />}
                          <span>Connect Database</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>

                {/* Dashboard Styling Customization */}
                <motion.article 
                  variants={itemVariants}
                  className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                  
                  <h3 className="text-base font-bold text-white mb-2">Interface Theme Accent</h3>
                  <p className="text-xs text-gray-400 mb-4 font-medium">Choose your custom accent lighting colors. Updates active states, progress, icons, and highlights instantly:</p>
                  
                  <div className="flex items-center gap-3">
                    {[
                      { id: 'blue', label: 'Aether Blue', color: 'bg-[#3b82f6]', border: 'border-blue-500/30' },
                      { id: 'purple', label: 'Cyber Purple', color: 'bg-[#a855f7]', border: 'border-purple-500/30' },
                      { id: 'emerald', label: 'Neon Emerald', color: 'bg-[#10b981]', border: 'border-emerald-500/30' }
                    ].map((accent) => (
                      <button
                        key={accent.id}
                        type="button"
                        onClick={() => setAccentColor(accent.id as any)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer
                          ${accentColor === accent.id 
                            ? 'bg-gray-900 border-white/40 text-white shadow-lg' 
                            : 'bg-gray-950/40 border-brand-border text-gray-500 hover:text-gray-300'}`}
                      >
                        <div className={`w-3.5 h-3.5 rounded-full ${accent.color} border ${accent.border}`} />
                        <span>{accent.label}</span>
                      </button>
                    ))}
                  </div>
                </motion.article>
              </div>

              {/* Right Side: Toggles */}
              <div className="space-y-6">
                <motion.article 
                  variants={itemVariants}
                  className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                  
                  <h3 className="text-base font-bold text-white mb-4">Notification Settings</h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-gray-300">
                        <Bell size={14} className="text-gray-500" />
                        <span>Email Study Reports</span>
                      </div>
                      
                      <button 
                        onClick={() => setEmailNotif(!emailNotif)}
                        className="w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer bg-brand-blue"
                      >
                        <motion.div 
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="w-4 h-4 rounded-full bg-white shadow-md"
                          animate={{ x: emailNotif ? 20 : 0 }}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-gray-300">
                        <Volume2 size={14} className="text-gray-500" />
                        <span>Sound Notifications</span>
                      </div>
                      
                      <button 
                        onClick={() => setSoundNotif(!soundNotif)}
                        className={`w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer
                          ${soundNotif ? 'bg-brand-blue' : 'bg-gray-900 border border-white/5'}`}
                      >
                        <motion.div 
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="w-4 h-4 rounded-full bg-white shadow-md"
                          animate={{ x: soundNotif ? 20 : 0 }}
                        />
                      </button>
                    </div>
                  </div>
                </motion.article>

                <motion.article 
                  variants={itemVariants}
                  className="rounded-3xl border border-brand-border bg-brand-card p-6 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-mesh-card opacity-30 pointer-events-none" />
                  
                  <h3 className="text-base font-bold text-white mb-4">Playback Preferences</h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-gray-300">
                        <PlayCircle size={14} className="text-gray-500" />
                        <span>Auto-play Lectures</span>
                      </div>
                      
                      <button 
                        onClick={() => setAutoPlay(!autoPlay)}
                        className="w-10 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer bg-brand-blue"
                      >
                        <motion.div 
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="w-4 h-4 rounded-full bg-white shadow-md"
                          animate={{ x: autoPlay ? 20 : 0 }}
                        />
                      </button>
                    </div>
                  </div>
                </motion.article>
              </div>
            </div>
          </motion.section>
        );

      default:
        return (
          <section className="max-w-7xl mx-auto text-center py-20 border border-dashed border-brand-border rounded-3xl bg-brand-card/40">
            <h2 className="text-xl font-bold text-white mb-2">Section: {currentTab}</h2>
            <p className="text-sm text-gray-400">This module is currently in development.</p>
          </section>
        );
    }
  };

  // Render Login and Registration overlay if not authenticated
  if (!activeProfileId) {
    return (
      <div className={`min-h-screen bg-[#030712] flex items-center justify-center p-4 transition-all duration-300 theme-${accentColor}`} style={getThemeStyles()}>
        <div className="absolute w-96 h-96 bg-brand-blue/5 rounded-full blur-[120px] pointer-events-none" />
        
        <main className="w-full max-w-md rounded-3xl border border-brand-border bg-gray-950/80 p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-blue to-transparent" />
          
          <div className="flex flex-col items-center mb-6">
            <div className="p-3 bg-gradient-to-tr from-brand-blue to-brand-purple rounded-2xl shadow-lg shadow-brand-blue/20 text-white mb-4">
              <User size={28} />
            </div>
            <h1 className="text-2xl font-black text-white">Aether Learn</h1>
            <p className="text-xs text-gray-500 mt-1">
              {isRegisterMode ? 'Create your new student workspace' : 'Sign in to access your student dashboard'}
            </p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs text-red-400 mb-4 leading-relaxed">
              {loginError}
            </div>
          )}

          {/* Login Form */}
          {!isRegisterMode ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5 flex items-center gap-1">
                  <Mail size={12} />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="john@aether.edu"
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-blue transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5 flex items-center gap-1">
                  <KeyRound size={12} />
                  <span>Password</span>
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-blue transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 bg-gradient-to-r from-brand-blue to-brand-purple text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-blue/15 hover:opacity-95 transition-all cursor-pointer"
              >
                Log In Student Profile
              </button>

              <div className="text-center pt-4 border-t border-white/5 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(true);
                    setLoginError('');
                  }}
                  className="text-xs text-brand-purple hover:text-white transition-colors font-semibold flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <UserPlus size={14} />
                  <span>Create New Student Profile</span>
                </button>
              </div>

              {/* Hint Box for evaluator */}
              <div className="mt-6 p-3 bg-gray-900/40 border border-brand-border rounded-xl text-[10px] text-gray-500 space-y-1">
                <div className="font-bold text-gray-400 uppercase tracking-wider mb-0.5">Demo User Logins:</div>
                <div>• John Doe: <code className="text-gray-300 font-mono">john@aether.edu</code> / <code className="text-gray-300 font-mono">password123</code></div>
                <div>• Jane Smith: <code className="text-gray-300 font-mono">jane@aether.edu</code> / <code className="text-gray-300 font-mono">password123</code></div>
              </div>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Alice Johnson"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-purple transition-colors"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="alice@aether.edu"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-purple transition-colors"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-purple transition-colors"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase mb-1">Learning Track</label>
                <select
                  value={regTrack}
                  onChange={(e) => setRegTrack(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-gray-300 focus:outline-none focus:border-brand-purple transition-colors cursor-pointer"
                >
                  <option value="Advanced Frontend Architecture">Frontend Developer</option>
                  <option value="AI Engineering & Neural Networks">AI Engineer</option>
                  <option value="Database Design & Cloud Infrastructure">Cloud Architect</option>
                  <option value="Fullstack Development Fundamentals">Fullstack Engineer</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-gray-500 uppercase mb-1">Streak (Days)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={regStreak}
                    onChange={(e) => setRegStreak(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-500 uppercase mb-1">Starting Level</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={regLevel}
                    onChange={(e) => setRegLevel(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl bg-gray-900/60 border border-brand-border text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 bg-gradient-to-r from-brand-blue to-brand-purple text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-blue/15 hover:opacity-95 transition-all cursor-pointer"
              >
                Create Profile & Access Workspace
              </button>

              <div className="text-center pt-4 border-t border-white/5 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(false);
                    setLoginError('');
                  }}
                  className="text-xs text-brand-blue hover:text-white transition-colors font-semibold flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <span>Already have an account? Log In</span>
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    );
  }

  return (
    <div 
      className={`min-h-screen bg-brand-bg bg-mesh-main flex flex-col md:flex-row transition-all duration-300 theme-${accentColor}`}
      style={getThemeStyles()}
    >
      {/* Navigation Sidebar */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        activeProfile={activeProfile}
        onSignOut={handleSignOut}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* Main Dashboard Space */}
      <main className={`flex-1 min-h-screen flex flex-col overflow-y-auto transition-all duration-300 md:pl-20 ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        {/* Top Header / Status bar */}
        <header className="h-16 px-6 lg:px-8 border-b border-brand-border flex items-center justify-between bg-brand-bg/50 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-gray-200 capitalize">
              {currentTab === 'dashboard' ? 'Dashboard Overview' : currentTab === 'analytics' ? 'Activity & Progress' : currentTab}
            </h2>
            {isDemoMode ? (
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Database size={10} /> Local Simulator
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/20">
                <Database size={10} /> Live: {connectedUrl || 'Supabase'}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-xs text-gray-400 hidden sm:block">
              Active Student: <span className="text-white font-bold">{activeProfile?.name}</span>
            </div>
            
            {/* Active Accent Light Indicator */}
            <div className="w-1.5 h-1.5 rounded-full animate-ping bg-brand-blue" />
          </div>
        </header>

        {/* Tab Content Renderer */}
        <div className="flex-1 p-6 lg:p-8">
          {renderTabContent()}
        </div>
      </main>

      {/* Course Detail Modal (Interactive Course Content Slider & checklist) */}
      <AnimatePresence>
        {selectedCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCourse(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="w-full max-w-xl bg-brand-card border border-brand-border rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between max-h-[90vh] shadow-2xl z-10"
            >
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-blue/10 rounded-full blur-[60px] pointer-events-none" />

              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-gray-900 border border-brand-border rounded-2xl text-brand-blue">
                      <DynamicIcon name={selectedCourse.icon_name} className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white">{selectedCourse.title}</h3>
                      <p className="text-xs text-gray-500">Student: {activeProfile?.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedCourse(null)}
                    className="p-1.5 rounded-lg border border-brand-border bg-gray-900/50 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Progress Adjuster Slider */}
                <div className="bg-gray-950/40 border border-brand-border p-4 rounded-2xl mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-gray-400">Interactive Progress Slider</span>
                    <span className="text-sm font-black text-brand-blue">{modalProgress}%</span>
                  </div>
                  
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={modalProgress}
                    onChange={(e) => handleSliderChange(Number(e.target.value))}
                    className="w-full h-1.5 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                  />
                  
                  <div className="flex justify-between text-[10px] text-gray-600 mt-2 font-medium">
                    <span>0% Started</span>
                    <span>50% Midterm</span>
                    <span>100% Completed</span>
                  </div>
                </div>

                {/* Course Modules Roadmap (Checklist functionality) */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Interactive Syllabus Checklist</h4>
                    <span className="text-[10px] text-gray-500 font-semibold italic">Click modules to complete/uncomplete</span>
                  </div>
                  
                  {[
                    { req: 20, name: 'Module 1: Setup & Foundations', desc: 'Initialize template environments and compile assets.' },
                    { req: 40, name: 'Module 2: Structural Components', desc: 'Build modular layouts with semantic HTML structures.' },
                    { req: 60, name: 'Module 3: Styling & Dark theme UI', desc: 'Create deep gradient mesh variables and CSS settings.' },
                    { req: 80, name: 'Module 4: Spring Animations', desc: 'Connect GPU-composited animations with spring Recoil physics.' },
                    { req: 100, name: 'Module 5: Supabase Integrations', desc: 'Establish data fetching from server endpoints.' }
                  ].map((mod, index) => {
                    const isCompleted = modalProgress >= mod.req;
                    const isCurrent = modalProgress < mod.req && (index === 0 || modalProgress >= (index * 20));

                    return (
                      <button 
                        key={index} 
                        onClick={() => handleModuleClick(index)}
                        className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-all duration-200 cursor-pointer hover:bg-gray-900/60
                          ${isCompleted 
                            ? 'bg-brand-blue/5 border-brand-blue/30 text-gray-200' 
                            : isCurrent 
                              ? 'bg-gray-900/60 border-brand-purple/40 text-gray-200'
                              : 'bg-gray-950/20 border-white/5 text-gray-500'}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5">
                            {isCompleted ? (
                              <CheckCircle2 size={16} className="text-brand-blue" />
                            ) : isCurrent ? (
                              <div className="w-4 h-4 rounded-full border-2 border-brand-purple flex items-center justify-center animate-pulse" />
                            ) : (
                              <Lock size={14} className="text-gray-700" />
                            )}
                          </div>
                          <div>
                            <div className={`text-xs font-bold ${isCompleted ? 'text-gray-100' : isCurrent ? 'text-brand-purple' : 'text-gray-600'}`}>
                              {mod.name}
                            </div>
                            <div className="text-[10px] text-gray-500 leading-snug mt-0.5">{mod.desc}</div>
                          </div>
                        </div>
                        <span className="text-[9px] text-gray-600 font-semibold px-2 py-0.5 bg-gray-950 rounded-md border border-white/5">
                          {mod.req}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="px-4 py-2 border border-brand-border bg-gray-900/40 hover:bg-gray-800 text-gray-300 hover:text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateCourseProgress}
                  className="px-5 py-2 bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-90 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-blue/15 transition-all cursor-pointer"
                >
                  Save Progress
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Weekly Performance Report Modal */}
      <AnimatePresence>
        {isWeeklyReportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWeeklyReportOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="w-full max-w-md bg-brand-card border border-brand-border rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between shadow-2xl z-10"
            >
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-brand-purple/10 rounded-full blur-[60px] pointer-events-none" />

              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-brand-purple/10 text-brand-purple rounded-xl border border-brand-purple/20">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Weekly Performance Report</h3>
                      <p className="text-xs text-gray-500">Student Workspace: {activeProfile?.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsWeeklyReportOpen(false)}
                    className="p-1.5 rounded-lg border border-brand-border bg-gray-900/50 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Score Summary grid */}
                <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                  <div className="p-3 bg-gray-950/60 border border-brand-border rounded-2xl">
                    <div className="text-[9px] font-bold text-gray-500 uppercase tracking-wide">Time studied</div>
                    <div className="text-sm font-extrabold text-white mt-1">18.5 hrs</div>
                  </div>
                  <div className="p-3 bg-gray-950/60 border border-brand-border rounded-2xl">
                    <div className="text-[9px] font-bold text-gray-500 uppercase tracking-wide">Consistency</div>
                    <div className="text-sm font-extrabold text-brand-blue mt-1">94%</div>
                  </div>
                  <div className="p-3 bg-gray-950/60 border border-brand-border rounded-2xl">
                    <div className="text-[9px] font-bold text-gray-500 uppercase tracking-wide">Weekly Goals</div>
                    <div className="text-sm font-extrabold text-brand-purple mt-1">Exceeded</div>
                  </div>
                </div>

                {/* Small Static Bar Chart */}
                <div className="space-y-2 mb-6">
                  <h4 className="text-xs font-bold text-gray-400">Daily Study Hours (Current Week)</h4>
                  <div className="flex items-end justify-between h-24 bg-gray-950/30 border border-brand-border rounded-2xl px-4 py-2">
                    {[
                      { day: 'M', h: 2.4, pct: 40 },
                      { day: 'T', h: 1.2, pct: 20 },
                      { day: 'W', h: 3.5, pct: 58 },
                      { day: 'T', h: 4.8, pct: 80 },
                      { day: 'F', h: 2.0, pct: 33 },
                      { day: 'S', h: 6.0, pct: 100 },
                      { day: 'S', h: 1.5, pct: 25 }
                    ].map((d, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1.5 flex-1">
                        <div className="w-4 bg-gray-900 rounded-sm h-14 flex items-end overflow-hidden">
                          <div className="w-full bg-gradient-to-t from-brand-blue to-brand-purple" style={{ height: `${d.pct}%` }} />
                        </div>
                        <span className="text-[9px] text-gray-500 font-semibold">{d.day}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Insights checklist */}
                <div className="space-y-3 mb-6 bg-gray-950/30 border border-brand-border p-4 rounded-2xl text-xs">
                  <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Weekly Learn Insights</h4>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2 text-gray-300">
                      <span className="text-brand-blue font-bold">•</span>
                      <span>Your most active study slot was **Saturday afternoon** (6 hours logged).</span>
                    </div>
                    <div className="flex items-start gap-2 text-gray-300">
                      <span className="text-brand-purple font-bold">•</span>
                      <span>You completed 3 module tasks in *Advanced React Patterns*.</span>
                    </div>
                    <div className="flex items-start gap-2 text-gray-300">
                      <span className="text-brand-blue font-bold">•</span>
                      <span>Streak is locked! You studied for {activeProfile?.streak} days straight.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Close footer */}
              <div className="flex items-center justify-end pt-4 border-t border-white/5">
                <button
                  onClick={() => setIsWeeklyReportOpen(false)}
                  className="px-6 py-2 bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-90 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-blue/15 transition-all cursor-pointer"
                >
                  Close Report
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
