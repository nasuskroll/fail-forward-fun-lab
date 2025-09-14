-- Create classes table with readable class codes
CREATE TABLE public.classes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  class_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Create class memberships table
CREATE TABLE public.class_memberships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'active',
  UNIQUE(class_id, student_id)
);

-- Create assignments table with optional due dates
CREATE TABLE public.assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assignment_type TEXT NOT NULL DEFAULT 'custom',
  linked_lesson_id INTEGER,
  linked_challenge_id INTEGER,
  due_date TIMESTAMP WITH TIME ZONE,
  is_required BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create assignment submissions table
CREATE TABLE public.assignment_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'submitted',
  UNIQUE(assignment_id, student_id)
);

-- Enable RLS on all new tables
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for classes table
CREATE POLICY "Teachers can manage their own classes" 
ON public.classes 
FOR ALL 
USING (auth.uid() = teacher_id);

CREATE POLICY "Students can view classes they are members of" 
ON public.classes 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.class_memberships 
    WHERE class_id = classes.id 
    AND student_id = auth.uid() 
    AND status = 'active'
  )
);

-- RLS Policies for class_memberships table
CREATE POLICY "Teachers can view memberships of their classes" 
ON public.class_memberships 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.classes 
    WHERE id = class_memberships.class_id 
    AND teacher_id = auth.uid()
  )
);

CREATE POLICY "Students can view their own memberships" 
ON public.class_memberships 
FOR SELECT 
USING (auth.uid() = student_id);

CREATE POLICY "Students can create their own memberships" 
ON public.class_memberships 
FOR INSERT 
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Teachers can manage memberships in their classes" 
ON public.class_memberships 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.classes 
    WHERE id = class_memberships.class_id 
    AND teacher_id = auth.uid()
  )
);

-- RLS Policies for assignments table
CREATE POLICY "Teachers can manage assignments in their classes" 
ON public.assignments 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.classes 
    WHERE id = assignments.class_id 
    AND teacher_id = auth.uid()
  )
);

CREATE POLICY "Students can view assignments in their classes" 
ON public.assignments 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.class_memberships cm
    JOIN public.classes c ON cm.class_id = c.id
    WHERE cm.class_id = assignments.class_id 
    AND cm.student_id = auth.uid() 
    AND cm.status = 'active'
  )
);

-- RLS Policies for assignment_submissions table
CREATE POLICY "Students can manage their own submissions" 
ON public.assignment_submissions 
FOR ALL 
USING (auth.uid() = student_id);

CREATE POLICY "Teachers can view submissions in their classes" 
ON public.assignment_submissions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.assignments a
    JOIN public.classes c ON a.class_id = c.id
    WHERE a.id = assignment_submissions.assignment_id 
    AND c.teacher_id = auth.uid()
  )
);

-- Add triggers for updated_at columns
CREATE TRIGGER update_classes_updated_at
BEFORE UPDATE ON public.classes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_assignments_updated_at
BEFORE UPDATE ON public.assignments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate readable class codes
CREATE OR REPLACE FUNCTION public.generate_class_code(subject_prefix TEXT DEFAULT 'CLASS')
RETURNS TEXT AS $$
DECLARE
  year_suffix TEXT;
  counter INTEGER;
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  -- Get current year as suffix
  year_suffix := EXTRACT(YEAR FROM NOW())::TEXT;
  
  -- Start with counter A
  counter := 65; -- ASCII for 'A'
  
  LOOP
    -- Generate code like "MATH-2024A"
    new_code := subject_prefix || '-' || year_suffix || CHR(counter);
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM public.classes WHERE class_code = new_code) INTO code_exists;
    
    -- If code doesn't exist, return it
    IF NOT code_exists THEN
      RETURN new_code;
    END IF;
    
    -- Move to next letter (B, C, D, etc.)
    counter := counter + 1;
    
    -- If we've exhausted single letters, add numbers
    IF counter > 90 THEN -- ASCII for 'Z'
      counter := 65;
      year_suffix := year_suffix || '1';
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;