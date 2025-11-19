-- Unify RLS policies to fix public portfolio access
-- Drop existing multiple SELECT policies and replace with single unified policies

-- 1) Challenge completions - unified SELECT policy
DROP POLICY IF EXISTS "Public portfolio items viewable via username" ON public.challenge_completions;
DROP POLICY IF EXISTS "Teachers can view all challenge completions" ON public.challenge_completions;
DROP POLICY IF EXISTS "Users can view peer submissions after completing challenge" ON public.challenge_completions;
DROP POLICY IF EXISTS "Users can view their own challenge completions" ON public.challenge_completions;

CREATE POLICY "Unified challenge view"
ON public.challenge_completions
FOR SELECT
USING (
  -- Public by username (viewer can be anonymous)
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = challenge_completions.user_id
      AND profiles.username IS NOT NULL
  )
  OR
  -- Owner
  auth.uid() = user_id
  OR
  -- Teacher / admin
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['teacher','admin'])
  )
  OR
  -- Peer completion case
  (
    auth.uid() IS NOT NULL
    AND user_has_completed_challenge(challenge_id)
  )
);

-- 2) Lesson completions - unified SELECT policy
DROP POLICY IF EXISTS "Public lesson completions viewable via username" ON public.lesson_completions;
DROP POLICY IF EXISTS "Teachers can view all completions" ON public.lesson_completions;
DROP POLICY IF EXISTS "Users can view their own completions" ON public.lesson_completions;

CREATE POLICY "Unified lesson completions view"
ON public.lesson_completions
FOR SELECT
USING (
  -- Public by username (viewer can be anonymous)
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = lesson_completions.user_id
      AND profiles.username IS NOT NULL
  )
  OR
  -- Owner
  auth.uid() = user_id
  OR
  -- Teacher / admin
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['teacher','admin'])
  )
);

-- 3) Lesson reflections - unified SELECT policy
DROP POLICY IF EXISTS "Public reflections viewable via username" ON public.lesson_reflections;
DROP POLICY IF EXISTS "Allow viewing reflections through shared portfolios" ON public.lesson_reflections;
DROP POLICY IF EXISTS "Teachers can view all reflections" ON public.lesson_reflections;
DROP POLICY IF EXISTS "Users can view their own reflections" ON public.lesson_reflections;

CREATE POLICY "Unified reflections view"
ON public.lesson_reflections
FOR SELECT
USING (
  -- Public by username (viewer can be anonymous)
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = lesson_reflections.user_id
      AND profiles.username IS NOT NULL
  )
  OR
  -- Owner
  auth.uid() = user_id
  OR
  -- Teacher / admin
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['teacher','admin'])
  )
);

-- 4) Profiles - unified SELECT policy
DROP POLICY IF EXISTS "Public profiles are viewable by username" ON public.profiles;
DROP POLICY IF EXISTS "Teachers can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

CREATE POLICY "Unified profiles view"
ON public.profiles
FOR SELECT
USING (
  -- Public by username (viewer can be anonymous)
  username IS NOT NULL
  OR
  -- Owner
  auth.uid() = id
  OR
  -- Teacher / admin
  get_current_user_role() = ANY (ARRAY['teacher','admin'])
);