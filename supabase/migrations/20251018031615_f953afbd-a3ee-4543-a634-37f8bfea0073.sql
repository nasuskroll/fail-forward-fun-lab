-- Fix the trigger to handle empty strings
CREATE OR REPLACE FUNCTION public.set_portfolio_share_defaults()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  -- Generate a unique share token if not provided or empty
  IF NEW.share_token IS NULL OR NEW.share_token = '' THEN
    NEW.share_token := generate_share_token();
  END IF;
  
  -- Set expiration to 1 year from now if not provided
  IF NEW.expires_at IS NULL THEN
    NEW.expires_at := NOW() + INTERVAL '1 year';
  END IF;
  
  -- Set is_active to true if not provided
  IF NEW.is_active IS NULL THEN
    NEW.is_active := TRUE;
  END IF;
  
  -- Set view_count to 0 if not provided
  IF NEW.view_count IS NULL THEN
    NEW.view_count := 0;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Update existing rows with empty share_token
UPDATE public.portfolio_shares 
SET share_token = generate_share_token() 
WHERE share_token = '' OR share_token IS NULL;