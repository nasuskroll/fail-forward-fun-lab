-- Fix portfolio_shares table to auto-generate share_token
-- Create a trigger to generate share tokens automatically

-- First, let's create a function to generate a random share token
CREATE OR REPLACE FUNCTION generate_share_token()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..32 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger function to set share_token and expires_at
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
$$ LANGUAGE plpgsql;

-- Create the trigger
DROP TRIGGER IF EXISTS portfolio_share_defaults_trigger ON portfolio_shares;
CREATE TRIGGER portfolio_share_defaults_trigger
  BEFORE INSERT ON portfolio_shares
  FOR EACH ROW
  EXECUTE FUNCTION set_portfolio_share_defaults();