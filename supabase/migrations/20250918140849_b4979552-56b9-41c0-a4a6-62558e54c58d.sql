-- Add policy to allow authenticated users to read classes for joining
CREATE POLICY "Authenticated users can view classes for joining"
ON public.classes
FOR SELECT
USING (auth.uid() IS NOT NULL AND is_active = true);