-- Remove class-related tables and functions to simplify to enhanced portfolio sharing system

-- Drop dependent tables first (foreign key constraints)
DROP TABLE IF EXISTS public.assignment_submissions CASCADE;
DROP TABLE IF EXISTS public.assignments CASCADE;
DROP TABLE IF EXISTS public.class_memberships CASCADE;
DROP TABLE IF EXISTS public.classes CASCADE;

-- Drop class-related functions
DROP FUNCTION IF EXISTS public.user_is_teacher_of_class(uuid);
DROP FUNCTION IF EXISTS public.user_is_student_in_class(uuid);
DROP FUNCTION IF EXISTS public.generate_class_code(text);

-- Enhance teacher_feedback table to work without classes
ALTER TABLE public.teacher_feedback 
ADD COLUMN IF NOT EXISTS portfolio_share_id uuid,
ADD COLUMN IF NOT EXISTS feedback_type text DEFAULT 'portfolio'::text;

-- Update teacher_feedback RLS policies to work with portfolios directly
DROP POLICY IF EXISTS "Teachers can manage all feedback" ON public.teacher_feedback;
DROP POLICY IF EXISTS "Students can view their own feedback" ON public.teacher_feedback;

-- New RLS policies for simplified feedback system
CREATE POLICY "Teachers can create feedback on any portfolio"
ON public.teacher_feedback
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('teacher', 'admin')
  )
);

CREATE POLICY "Teachers can view all feedback"
ON public.teacher_feedback
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('teacher', 'admin')
  )
);

CREATE POLICY "Students can view feedback on their portfolios"
ON public.teacher_feedback
FOR SELECT
USING (
  auth.uid() = student_id
);

CREATE POLICY "Teachers can update their own feedback"
ON public.teacher_feedback
FOR UPDATE
USING (auth.uid() = teacher_id);

-- Enhance portfolio_shares for teacher collections
ALTER TABLE public.portfolio_shares 
ADD COLUMN IF NOT EXISTS teacher_collection text,
ADD COLUMN IF NOT EXISTS notes text;

-- Add index for better performance on portfolio sharing
CREATE INDEX IF NOT EXISTS idx_portfolio_shares_user_id ON public.portfolio_shares(user_id);
CREATE INDEX IF NOT EXISTS idx_teacher_feedback_portfolio_id ON public.teacher_feedback(portfolio_id);