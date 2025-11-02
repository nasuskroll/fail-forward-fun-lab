-- Update get_public_portfolio_by_username to exclude dummy portfolio items
DROP FUNCTION IF EXISTS public.get_public_portfolio_by_username(text);

CREATE OR REPLACE FUNCTION public.get_public_portfolio_by_username(username_param text)
 RETURNS TABLE(portfolio_id uuid, user_id uuid, title text, description text, image_url text, category text, evidence_type text, submission_images text[], submission_text text, reflection text, created_at timestamp with time zone, challenge_id integer, lesson_id integer, is_featured boolean, reflections jsonb)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
BEGIN
  -- Get user ID from username
  SELECT p.id INTO v_user_id
  FROM public.profiles p
  WHERE p.username = username_param;
  
  -- If user not found, return empty
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  -- Return portfolio items with reflections (excluding dummy portfolio entries)
  RETURN QUERY
  SELECT * FROM (
    -- Challenge completions (all have challenge_id so no filter needed)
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
    WHERE cc.user_id = v_user_id
    
    UNION ALL
    
    -- Lesson completions with reflections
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
      (
        SELECT jsonb_object_agg(lr.question_id, lr.response)
        FROM public.lesson_reflections lr
        WHERE lr.user_id = lc.user_id AND lr.lesson_id = lc.lesson_id
      ) as reflections
    FROM public.lesson_completions lc
    WHERE lc.user_id = v_user_id
  ) combined
  ORDER BY created_at DESC;
END;
$function$;