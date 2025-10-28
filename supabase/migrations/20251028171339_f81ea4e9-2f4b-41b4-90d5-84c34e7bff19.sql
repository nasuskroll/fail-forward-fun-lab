-- Drop and recreate get_user_portfolio without reflection subquery
DROP FUNCTION IF EXISTS public.get_user_portfolio(uuid);

CREATE OR REPLACE FUNCTION public.get_user_portfolio(user_id_param uuid)
RETURNS TABLE(
  portfolio_id uuid,
  user_id uuid,
  title text,
  description text,
  image_url text,
  category text,
  evidence_type text,
  submission_images text[],
  submission_text text,
  reflection text,
  created_at timestamp with time zone,
  challenge_id integer,
  lesson_id integer,
  is_featured boolean,
  reflections jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  RETURN QUERY
  SELECT * FROM (
    -- Get all challenge completions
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
    
    -- Get all lesson completions WITHOUT reflection subquery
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
$function$;

-- Drop and recreate get_portfolio_by_share_token without reflection subquery
DROP FUNCTION IF EXISTS public.get_portfolio_by_share_token(text, integer, integer);
DROP FUNCTION IF EXISTS public.get_portfolio_by_share_token(text);

CREATE OR REPLACE FUNCTION public.get_portfolio_by_share_token(share_token_param text)
RETURNS TABLE(
  portfolio_id uuid,
  user_id uuid,
  title text,
  description text,
  image_url text,
  category text,
  evidence_type text,
  submission_images text[],
  submission_text text,
  reflection text,
  created_at timestamp with time zone,
  challenge_id integer,
  lesson_id integer,
  is_featured boolean,
  reflections jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_user_id uuid;
  v_is_valid boolean;
BEGIN
  -- Verify the share token is valid and active
  SELECT ps.user_id, true INTO v_user_id, v_is_valid
  FROM public.portfolio_shares ps
  WHERE ps.share_token = share_token_param
  AND ps.is_active = true
  AND ps.expires_at > now();
  
  -- If share is invalid, return empty result
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  -- Increment view count
  PERFORM public.increment_portfolio_share_views(share_token_param);
  
  -- Return all portfolio items WITHOUT reflection subquery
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
    WHERE cc.user_id = v_user_id
    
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
    WHERE lc.user_id = v_user_id
  ) combined
  ORDER BY created_at DESC;
END;
$function$;