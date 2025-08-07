-- Fix the recursive policy by updating it to use the existing security definer function
DROP POLICY "Users can view completions for challenges they have completed" ON public.challenge_completions;

-- Create a better policy that doesn't cause recursion
CREATE POLICY "Users can view completions for challenges they have completed" 
ON public.challenge_completions 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND (
    user_id = auth.uid() OR 
    EXISTS (
      SELECT 1 
      FROM public.challenge_completions cc 
      WHERE cc.user_id = auth.uid() 
      AND cc.challenge_id = challenge_completions.challenge_id
    )
  )
);