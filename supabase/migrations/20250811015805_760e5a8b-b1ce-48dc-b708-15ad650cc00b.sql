-- Fix the infinite recursion in RLS policy
-- First drop the problematic policy
DROP POLICY IF EXISTS "Users can view peer submissions after completing challenge" ON public.challenge_completions;

-- Create a security definer function to check if user has completed a challenge
CREATE OR REPLACE FUNCTION public.user_has_completed_challenge(challenge_id_param INTEGER)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.challenge_completions 
    WHERE user_id = auth.uid() AND challenge_id = challenge_id_param
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Recreate the policy using the function
CREATE POLICY "Users can view peer submissions after completing challenge" 
ON public.challenge_completions 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND (
    user_id = auth.uid() OR 
    public.user_has_completed_challenge(challenge_id)
  )
);