-- Fix infinite recursion in RLS policies by using security definer functions

-- First, create helper functions to avoid circular references
CREATE OR REPLACE FUNCTION public.user_is_teacher_of_class(class_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.classes 
    WHERE id = class_id_param AND teacher_id = auth.uid()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.user_is_student_in_class(class_id_param uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.class_memberships 
    WHERE class_id = class_id_param 
    AND student_id = auth.uid() 
    AND status = 'active'
  );
END;
$$;

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Students can view classes they are members of" ON public.classes;
DROP POLICY IF EXISTS "Teachers can view memberships in their classes" ON public.class_memberships;

-- Recreate classes policies without circular references
CREATE POLICY "Students can view classes they are members of" 
ON public.classes 
FOR SELECT 
USING (user_is_student_in_class(id));

-- Recreate class_memberships policies without circular references  
CREATE POLICY "Teachers can view memberships in their classes" 
ON public.class_memberships 
FOR SELECT 
USING (user_is_teacher_of_class(class_id));