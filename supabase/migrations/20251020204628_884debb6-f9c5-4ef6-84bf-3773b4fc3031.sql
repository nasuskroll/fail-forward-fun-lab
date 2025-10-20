-- Add RLS policy to allow viewing lesson reflections through shared portfolios
CREATE POLICY "Allow viewing reflections through shared portfolios"
ON public.lesson_reflections
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.portfolio_shares ps
    WHERE ps.user_id = lesson_reflections.user_id
    AND ps.is_active = true
    AND ps.expires_at > now()
  )
);