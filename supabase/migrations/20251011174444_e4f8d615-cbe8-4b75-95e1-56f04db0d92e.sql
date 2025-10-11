-- Add indexes to improve portfolio query performance
-- These indexes will speed up the lookups that were causing timeouts

-- Index for lesson reflections lookups by user and lesson
CREATE INDEX IF NOT EXISTS idx_lesson_reflections_user_lesson 
ON public.lesson_reflections(user_id, lesson_id);

-- Index for challenge completions sorting and filtering
CREATE INDEX IF NOT EXISTS idx_challenge_completions_user_completed 
ON public.challenge_completions(user_id, completed_at DESC);

-- Index for lesson completions sorting and filtering
CREATE INDEX IF NOT EXISTS idx_lesson_completions_user_completed 
ON public.lesson_completions(user_id, completed_at DESC);

-- Index for portfolio shares lookups
CREATE INDEX IF NOT EXISTS idx_portfolio_shares_token_active 
ON public.portfolio_shares(share_token, is_active, expires_at) 
WHERE is_active = true;