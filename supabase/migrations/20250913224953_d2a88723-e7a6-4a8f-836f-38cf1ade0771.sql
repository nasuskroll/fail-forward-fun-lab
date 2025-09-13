-- Fix the share_token generation issue by updating the default value
-- Remove the problematic base64url encoding and use a simpler approach

ALTER TABLE portfolio_shares 
ALTER COLUMN share_token 
SET DEFAULT NULL;

-- Update the trigger function to handle the token generation properly
CREATE OR REPLACE FUNCTION set_portfolio_share_defaults()
RETURNS TRIGGER AS $$
BEGIN
  -- Generate a unique share token if not provided
  IF NEW.share_token IS NULL THEN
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
$$ LANGUAGE plpgsql SET search_path = public;