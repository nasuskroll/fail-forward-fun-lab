-- Fix infinite recursion in RLS policies

-- Drop existing policies that are causing infinite recursion
DROP POLICY IF EXISTS "Teachers can manage their own classes" ON classes;
DROP POLICY IF EXISTS "Students can view classes they are members of" ON classes;
DROP POLICY IF EXISTS "Teachers can manage memberships in their classes" ON class_memberships;
DROP POLICY IF EXISTS "Students can view their own memberships" ON class_memberships;
DROP POLICY IF EXISTS "Students can create their own memberships" ON class_memberships;
DROP POLICY IF EXISTS "Teachers can view memberships of their classes" ON class_memberships;

-- Create new policies without infinite recursion
-- Classes policies
CREATE POLICY "Teachers can manage their own classes" 
ON classes 
FOR ALL 
TO authenticated
USING (auth.uid() = teacher_id)
WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Students can view classes they are members of" 
ON classes 
FOR SELECT 
TO authenticated
USING (
  id IN (
    SELECT class_id 
    FROM class_memberships 
    WHERE student_id = auth.uid() 
    AND status = 'active'
  )
);

-- Class memberships policies
CREATE POLICY "Students can create their own memberships" 
ON class_memberships 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can view their own memberships" 
ON class_memberships 
FOR SELECT 
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can update their own memberships" 
ON class_memberships 
FOR UPDATE 
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Teachers can view memberships in their classes" 
ON class_memberships 
FOR SELECT 
TO authenticated
USING (
  class_id IN (
    SELECT id 
    FROM classes 
    WHERE teacher_id = auth.uid()
  )
);

CREATE POLICY "Teachers can update memberships in their classes" 
ON class_memberships 
FOR UPDATE 
TO authenticated
USING (
  class_id IN (
    SELECT id 
    FROM classes 
    WHERE teacher_id = auth.uid()
  )
);

CREATE POLICY "Teachers can delete memberships in their classes" 
ON class_memberships 
FOR DELETE 
TO authenticated
USING (
  class_id IN (
    SELECT id 
    FROM classes 
    WHERE teacher_id = auth.uid()
  )
);