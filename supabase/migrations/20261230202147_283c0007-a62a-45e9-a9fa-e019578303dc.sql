-- Role checks do not need elevated privileges: users can read only their own role rows.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Shared server-side validation for lesson completion inserts and the completion RPC.
CREATE OR REPLACE FUNCTION public.lesson_reflections_complete(_user_id uuid, _lesson_id integer)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_questions text[];
  v_min_lengths integer[];
BEGIN
  CASE _lesson_id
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
      RETURN false;
  END CASE;

  RETURN NOT EXISTS (
    SELECT 1
    FROM unnest(v_questions, v_min_lengths) AS required(question_id, min_length)
    WHERE NOT EXISTS (
      SELECT 1
      FROM public.lesson_reflections lr
      WHERE lr.user_id = _user_id
        AND lr.lesson_id = _lesson_id
        AND lr.question_id = required.question_id
        AND length(btrim(lr.response)) >= required.min_length
    )
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.lesson_reflections_complete(uuid, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.lesson_reflections_complete(uuid, integer) TO authenticated, service_role;

CREATE POLICY "Users can complete lessons with required reflections"
ON public.lesson_completions
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND public.lesson_reflections_complete(user_id, lesson_id)
);

GRANT INSERT ON public.lesson_completions TO authenticated;

CREATE OR REPLACE FUNCTION public.complete_lesson(lesson_id_param integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in required';
  END IF;

  IF NOT public.lesson_reflections_complete(v_user_id, lesson_id_param) THEN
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

REVOKE EXECUTE ON FUNCTION public.complete_lesson(integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_lesson(integer) TO authenticated, service_role;