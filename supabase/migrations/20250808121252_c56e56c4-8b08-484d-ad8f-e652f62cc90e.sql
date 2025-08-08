-- Fix the infinite recursion in challenge_completions policies
DROP POLICY IF EXISTS "Users can view completions for challenges they have completed" ON public.challenge_completions;

-- Create a simpler policy that allows users to view submissions after they complete a challenge
CREATE POLICY "Users can view peer submissions after completing challenge" ON public.challenge_completions
FOR SELECT USING (
  auth.uid() IS NOT NULL AND (
    user_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM public.challenge_completions cc 
      WHERE cc.user_id = auth.uid() 
      AND cc.challenge_id = challenge_completions.challenge_id
      LIMIT 1
    )
  )
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create portfolio table for showcasing completed work
CREATE TABLE public.portfolios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  category TEXT NOT NULL DEFAULT 'challenge',
  challenge_id INTEGER,
  lesson_id INTEGER,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on portfolios
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

-- Portfolio policies
CREATE POLICY "Users can view all portfolios" ON public.portfolios
FOR SELECT USING (true);

CREATE POLICY "Users can insert their own portfolio items" ON public.portfolios
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own portfolio items" ON public.portfolios
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own portfolio items" ON public.portfolios
FOR DELETE USING (auth.uid() = user_id);

-- Teacher comments/grades table
CREATE TABLE public.teacher_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  teacher_id UUID NOT NULL,
  student_id UUID NOT NULL,
  challenge_completion_id UUID,
  lesson_completion_id UUID,
  portfolio_id UUID,
  grade INTEGER CHECK (grade >= 0 AND grade <= 100),
  comments TEXT,
  is_private BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on teacher feedback
ALTER TABLE public.teacher_feedback ENABLE ROW LEVEL SECURITY;

-- Teacher feedback policies
CREATE POLICY "Teachers can manage all feedback" ON public.teacher_feedback
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role IN ('teacher', 'admin')
  )
);

CREATE POLICY "Students can view their own feedback" ON public.teacher_feedback
FOR SELECT USING (auth.uid() = student_id);

-- Add foreign key references
ALTER TABLE public.teacher_feedback 
ADD CONSTRAINT fk_challenge_completion 
FOREIGN KEY (challenge_completion_id) 
REFERENCES public.challenge_completions(id) ON DELETE CASCADE;

ALTER TABLE public.teacher_feedback 
ADD CONSTRAINT fk_lesson_completion 
FOREIGN KEY (lesson_completion_id) 
REFERENCES public.lesson_completions(id) ON DELETE CASCADE;

ALTER TABLE public.teacher_feedback 
ADD CONSTRAINT fk_portfolio 
FOREIGN KEY (portfolio_id) 
REFERENCES public.portfolios(id) ON DELETE CASCADE;

-- Create trigger for portfolio updated_at
CREATE TRIGGER update_portfolios_updated_at
BEFORE UPDATE ON public.portfolios
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for teacher_feedback updated_at  
CREATE TRIGGER update_teacher_feedback_updated_at
BEFORE UPDATE ON public.teacher_feedback
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();