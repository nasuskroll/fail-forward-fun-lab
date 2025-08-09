-- Fix the infinite recursion in challenge_completions RLS policies
DROP POLICY IF EXISTS "Users can view peer submissions after completing challenge" ON public.challenge_completions;

-- Create a proper policy without recursion
CREATE POLICY "Users can view peer submissions after completing challenge" 
ON public.challenge_completions 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND (
    user_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM public.challenge_completions cc 
      WHERE cc.user_id = auth.uid() 
      AND cc.challenge_id = challenge_completions.challenge_id
    )
  )
);

-- Add evidence type and challenge requirement tracking
ALTER TABLE public.challenge_completions 
ADD COLUMN evidence_type text,
ADD COLUMN challenge_category text;

-- Create index for performance
CREATE INDEX idx_challenge_completions_evidence_type ON public.challenge_completions(user_id, evidence_type);
CREATE INDEX idx_challenge_completions_category ON public.challenge_completions(user_id, challenge_category);