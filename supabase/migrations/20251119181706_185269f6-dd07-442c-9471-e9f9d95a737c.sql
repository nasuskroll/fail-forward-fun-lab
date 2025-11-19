-- Drop and recreate public RLS policies (PERMISSIVE is default)
-- This allows anonymous users to view public portfolios by username

-- 1) Challenge completions
DROP POLICY IF EXISTS "Public portfolio items viewable via username" ON public.challenge_completions;
CREATE POLICY "Public portfolio items viewable via username"
ON public.challenge_completions
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM profiles
    WHERE profiles.id = challenge_completions.user_id
    AND profiles.username IS NOT NULL
  )
);

-- 2) Lesson completions  
DROP POLICY IF EXISTS "Public lesson completions viewable via username" ON public.lesson_completions;
CREATE POLICY "Public lesson completions viewable via username"
ON public.lesson_completions
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM profiles
    WHERE profiles.id = lesson_completions.user_id
    AND profiles.username IS NOT NULL
  )
);

-- 3) Lesson reflections
DROP POLICY IF EXISTS "Public reflections viewable via username" ON public.lesson_reflections;
CREATE POLICY "Public reflections viewable via username"
ON public.lesson_reflections
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM profiles
    WHERE profiles.id = lesson_reflections.user_id
    AND profiles.username IS NOT NULL
  )
);

-- 4) Profiles
DROP POLICY IF EXISTS "Public profiles are viewable by username" ON public.profiles;
CREATE POLICY "Public profiles are viewable by username"
ON public.profiles
FOR SELECT
USING (username IS NOT NULL);