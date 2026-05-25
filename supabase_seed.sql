-- ----------------------------------------------------
-- SUPABASE DATABASE SETUP & SEED SCRIPT
-- Copy and paste this script into your Supabase SQL Editor
-- ----------------------------------------------------

-- 1. Create courses table
CREATE TABLE IF NOT EXISTS public.courses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    progress INTEGER NOT NULL CHECK (progress >= 0 AND progress <= 100),
    icon_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- 3. Create a policy to allow public select/read access 
-- (This allows read-only fetching of courses without authentication)
CREATE POLICY "Allow public read access" 
ON public.courses 
FOR SELECT 
USING (true);

-- 4. Seed initial mock course data
INSERT INTO public.courses (title, progress, icon_name) 
VALUES
    ('Advanced React Patterns & Render Optimization', 78, 'Code2'),
    ('Next.js Production Architecture & Server Components', 45, 'Globe'),
    ('Framer Motion Masterclass: Fluid Web Animations', 90, 'Sparkles'),
    ('Database Design & PostgreSQL Performance Tuning', 15, 'Database'),
    ('TypeScript Deep Dive: Advanced Type Systems & Utility Types', 60, 'Cpu'),
    ('Tailwind CSS Utility-First Mastery & Design Systems', 30, 'Layers'),
    ('Node.js Scalable Backend Systems & APIs', 10, 'Server'),
    ('DevOps & Docker Containerization for Developers', 0, 'Terminal')
ON CONFLICT DO NOTHING;
