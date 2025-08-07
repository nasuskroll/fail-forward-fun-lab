-- Create table for tracking challenge completions
CREATE TABLE public.challenge_completions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  challenge_id INTEGER NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  submission_text TEXT,
  submission_images TEXT[],
  reflection TEXT,
  UNIQUE(user_id, challenge_id)
);

-- Enable Row Level Security
ALTER TABLE public.challenge_completions ENABLE ROW LEVEL SECURITY;

-- Create policies for challenge completions
CREATE POLICY "Users can view their own challenge completions" 
ON public.challenge_completions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own challenge completions" 
ON public.challenge_completions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own challenge completions" 
ON public.challenge_completions 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can view completions for challenges they have completed" 
ON public.challenge_completions 
FOR SELECT 
USING (
  challenge_id IN (
    SELECT challenge_id 
    FROM public.challenge_completions 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Teachers can view all challenge completions" 
ON public.challenge_completions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('teacher', 'admin')
  )
);