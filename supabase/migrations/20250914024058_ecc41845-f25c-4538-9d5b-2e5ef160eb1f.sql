-- Fix security warning for generate_class_code function by setting search_path
CREATE OR REPLACE FUNCTION public.generate_class_code(subject_prefix TEXT DEFAULT 'CLASS')
RETURNS TEXT 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;