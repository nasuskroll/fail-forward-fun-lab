-- Store roles separately from user-editable profiles.
CREATE TYPE public.app_role AS ENUM ('student', 'teacher', 'admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE TRIGGER update_user_roles_updated_at
BEFORE UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.user_roles (user_id, role)
SELECT id, role::public.app_role
FROM public.profiles
WHERE role IN ('student', 'teacher', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role::text
  FROM public.user_roles
  WHERE user_id = auth.uid()
  ORDER BY CASE role
    WHEN 'admin' THEN 1
    WHEN 'teacher' THEN 2
    ELSE 3
  END
  LIMIT 1
$$;

-- New accounts are always students; teacher/admin roles are assigned separately.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    'student'
  );

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'student')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Prevent client-side profile writes from changing the legacy role value.
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NOT NULL AND NEW.role IS DISTINCT FROM 'student' THEN
      RAISE EXCEPTION 'Teacher and admin roles must be assigned by an administrator';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role AND auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'Role changes must be made by an administrator';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_profile_role_trigger
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_role();

-- Complete lessons only after the required reflections exist and meet their minimum lengths.
CREATE OR REPLACE FUNCTION public.complete_lesson(lesson_id_param integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_questions text[];
  v_min_lengths integer[];
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in required';
  END IF;

  CASE lesson_id_param
    WHEN 1 THEN
      v_questions := ARRAY['surprise', 'roi-learning', 'selling-perspective', 'cuban-advice'];
      v_min_lengths := ARRAY[50, 50, 50, 50];
    WHEN 2 THEN
      v_questions := ARRAY['recent-posts', 'shareability-factors'];
      v_min_lengths := ARRAY[50, 75];
    WHEN 3 THEN
      v_questions := ARRAY['afraid-to-ask', 'what-if-asked', 'ask-result'];
      v_min_lengths := ARRAY[40, 50, 75];
    WHEN 4 THEN
      v_questions := ARRAY['limitations-creativity', 'create-constraints'];
      v_min_lengths := ARRAY[60, 80];
    ELSE
      RAISE EXCEPTION 'Invalid lesson';
  END CASE;

  IF EXISTS (
    SELECT 1
    FROM unnest(v_questions, v_min_lengths) AS required(question_id, min_length)
    WHERE NOT EXISTS (
      SELECT 1
      FROM public.lesson_reflections lr
      WHERE lr.user_id = v_user_id
        AND lr.lesson_id = lesson_id_param
        AND lr.question_id = required.question_id
        AND length(btrim(lr.response)) >= required.min_length
    )
  ) THEN
    RAISE EXCEPTION 'Complete all reflection questions before finishing this lesson';
  END IF;

  INSERT INTO public.lesson_completions (user_id, lesson_id)
  SELECT v_user_id, lesson_id_param
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.lesson_completions
    WHERE user_id = v_user_id
      AND lesson_id = lesson_id_param
  );

  RETURN true;
END;
$$;

DROP POLICY IF EXISTS "Users can insert their own completions" ON public.lesson_completions;
REVOKE INSERT ON public.lesson_completions FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.complete_lesson(integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_lesson(integer) TO authenticated, service_role;

-- Replace profile-role-based policies with checks against the protected role table.
DROP POLICY IF EXISTS "Unified profiles view" ON public.profiles;
CREATE POLICY "Public can view profiles with usernames"
ON public.profiles
FOR SELECT
TO anon, authenticated
USING (username IS NOT NULL);
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);
CREATE POLICY "Teachers and admins can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Unified challenge view" ON public.challenge_completions;
CREATE POLICY "Public can view challenges for public profiles"
ON public.challenge_completions
FOR SELECT
TO anon, authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles
  WHERE profiles.id = challenge_completions.user_id
    AND profiles.username IS NOT NULL
));
CREATE POLICY "Users can view their own challenge completions"
ON public.challenge_completions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
CREATE POLICY "Teachers and admins can view challenge completions"
ON public.challenge_completions
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);
CREATE POLICY "Students can view peers who completed the same challenge"
ON public.challenge_completions
FOR SELECT
TO authenticated
USING (public.user_has_completed_challenge(challenge_id));

DROP POLICY IF EXISTS "Unified lesson completions view" ON public.lesson_completions;
CREATE POLICY "Public can view lessons for public profiles"
ON public.lesson_completions
FOR SELECT
TO anon, authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles
  WHERE profiles.id = lesson_completions.user_id
    AND profiles.username IS NOT NULL
));
CREATE POLICY "Users can view their own lesson completions"
ON public.lesson_completions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
CREATE POLICY "Teachers and admins can view lesson completions"
ON public.lesson_completions
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Unified reflections view" ON public.lesson_reflections;
CREATE POLICY "Public can view reflections for public profiles"
ON public.lesson_reflections
FOR SELECT
TO anon, authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles
  WHERE profiles.id = lesson_reflections.user_id
    AND profiles.username IS NOT NULL
));
CREATE POLICY "Users can view their own reflections"
ON public.lesson_reflections
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
CREATE POLICY "Teachers and admins can view reflections"
ON public.lesson_reflections
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);

-- A share link no longer makes portfolio rows directly readable without its token.
DROP POLICY IF EXISTS "Users can view own portfolios and teachers can view all" ON public.portfolios;
CREATE POLICY "Users can view their own portfolio items"
ON public.portfolios
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
CREATE POLICY "Teachers and admins can view portfolio items"
ON public.portfolios
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Anyone can view active shares by token" ON public.portfolio_shares;
REVOKE SELECT ON public.portfolio_shares FROM anon;
CREATE POLICY "Teachers and admins can view portfolio shares"
ON public.portfolio_shares
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Teachers can create feedback on any portfolio" ON public.teacher_feedback;
CREATE POLICY "Teachers and admins can create feedback"
ON public.teacher_feedback
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Teachers can view all feedback" ON public.teacher_feedback;
CREATE POLICY "Teachers and admins can view feedback"
ON public.teacher_feedback
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  OR public.has_role(auth.uid(), 'admin')
);

-- Restrict the user-ID portfolio lookup to the owner or an authorized teacher/admin.
CREATE OR REPLACE FUNCTION public.get_user_portfolio(user_id_param uuid)
RETURNS TABLE(portfolio_id uuid, user_id uuid, title text, description text, image_url text, category text, evidence_type text, submission_images text[], submission_text text, reflection text, created_at timestamp with time zone, challenge_id integer, lesson_id integer, is_featured boolean, reflections jsonb)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN;
  END IF;

  IF auth.uid() <> user_id_param
    AND NOT (
      public.has_role(auth.uid(), 'teacher')
      OR public.has_role(auth.uid(), 'admin')
    ) THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT * FROM (
    SELECT
      cc.id as portfolio_id,
      cc.user_id,
      COALESCE(cc.challenge_category, 'Challenge ' || cc.challenge_id) as title,
      cc.submission_text as description,
      CASE
        WHEN cc.submission_images IS NOT NULL AND array_length(cc.submission_images, 1) > 0
        THEN cc.submission_images[1]
        ELSE NULL
      END as image_url,
      COALESCE(cc.challenge_category, 'challenge') as category,
      cc.evidence_type,
      cc.submission_images,
      cc.submission_text,
      cc.reflection,
      cc.completed_at as created_at,
      cc.challenge_id,
      NULL::integer as lesson_id,
      false as is_featured,
      NULL::jsonb as reflections
    FROM public.challenge_completions cc
    WHERE cc.user_id = user_id_param

    UNION ALL

    SELECT
      lc.id as portfolio_id,
      lc.user_id,
      'Lesson ' || lc.lesson_id as title,
      NULL as description,
      NULL as image_url,
      'lesson' as category,
      NULL as evidence_type,
      NULL::text[] as submission_images,
      NULL as submission_text,
      NULL as reflection,
      lc.completed_at as created_at,
      NULL::integer as challenge_id,
      lc.lesson_id,
      false as is_featured,
      NULL::jsonb as reflections
    FROM public.lesson_completions lc
    WHERE lc.user_id = user_id_param
  ) combined
  ORDER BY created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_user_portfolio(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_user_portfolio(uuid) TO authenticated, service_role;

-- Use PostgreSQL's strong random UUID generator instead of non-cryptographic random().
CREATE OR REPLACE FUNCTION public.generate_share_token()
RETURNS text
LANGUAGE sql
VOLATILE
SET search_path = public
AS $$
  SELECT replace(gen_random_uuid()::text, '-', '')
    || replace(gen_random_uuid()::text, '-', '')
$$;

-- Remove broad storage rules; owner-scoped policies already protect these operations.
DROP POLICY IF EXISTS "Users can upload their own challenge files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own challenge files" ON storage.objects;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.get_current_user_role() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_current_user_role() TO authenticated, service_role;