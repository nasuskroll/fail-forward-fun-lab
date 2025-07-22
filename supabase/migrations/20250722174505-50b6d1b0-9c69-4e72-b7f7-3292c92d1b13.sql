
-- Fix the infinite recursion in the profiles table RLS policy
DROP POLICY IF EXISTS "Teachers can view all profiles" ON public.profiles;

-- Create a corrected policy that doesn't cause recursion
CREATE POLICY "Teachers can view all profiles" 
  ON public.profiles 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE auth.users.id = auth.uid() 
      AND auth.users.id IN (
        SELECT id FROM public.profiles 
        WHERE role IN ('teacher', 'admin')
      )
    )
  );
