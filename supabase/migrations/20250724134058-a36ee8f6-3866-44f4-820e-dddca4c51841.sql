
-- First, create a security definer function to get user role safely
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Drop the problematic policy
DROP POLICY IF EXISTS "Teachers can view all profiles" ON public.profiles;

-- Create a new policy using the security definer function
CREATE POLICY "Teachers can view all profiles" 
  ON public.profiles 
  FOR SELECT 
  USING (public.get_current_user_role() IN ('teacher', 'admin'));
