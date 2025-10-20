-- Add indexes to challenge_completions table for better query performance
-- This will dramatically speed up portfolio queries

-- Index on user_id (most important - used in WHERE clause)
CREATE INDEX IF NOT EXISTS idx_challenge_completions_user_id 
ON public.challenge_completions(user_id);

-- Index on completed_at (used for ordering)
CREATE INDEX IF NOT EXISTS idx_challenge_completions_completed_at 
ON public.challenge_completions(completed_at DESC);

-- Composite index on (user_id, completed_at) for optimal performance
CREATE INDEX IF NOT EXISTS idx_challenge_completions_user_completed 
ON public.challenge_completions(user_id, completed_at DESC);

-- Add similar indexes to lesson_completions for consistency
CREATE INDEX IF NOT EXISTS idx_lesson_completions_user_id 
ON public.lesson_completions(user_id);

CREATE INDEX IF NOT EXISTS idx_lesson_completions_completed_at 
ON public.lesson_completions(completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_lesson_completions_user_completed 
ON public.lesson_completions(user_id, completed_at DESC);