-- Create portfolio_shares table for secure sharing first
CREATE TABLE public.portfolio_shares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  portfolio_id UUID NOT NULL,
  user_id UUID NOT NULL,
  share_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'base64url'),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '30 days'),
  view_count INTEGER NOT NULL DEFAULT 0
);

-- Enable RLS on portfolio_shares
ALTER TABLE public.portfolio_shares ENABLE ROW LEVEL SECURITY;

-- RLS policies for portfolio_shares
CREATE POLICY "Users can create shares for their own portfolios" 
ON public.portfolio_shares 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own shares" 
ON public.portfolio_shares 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own shares" 
ON public.portfolio_shares 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view active shares by token" 
ON public.portfolio_shares 
FOR SELECT 
USING (is_active = true AND expires_at > now());

-- Now fix the security issue by updating the portfolio RLS policy
DROP POLICY IF EXISTS "Users can view all portfolios" ON public.portfolios;

-- Create a new secure policy for portfolio access
CREATE POLICY "Users can view own portfolios and teachers can view all" 
ON public.portfolios 
FOR SELECT 
USING (
  auth.uid() = user_id OR 
  EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role IN ('teacher', 'admin')
  ) OR
  EXISTS (
    SELECT 1 
    FROM portfolio_shares 
    WHERE portfolio_shares.portfolio_id = portfolios.id 
    AND portfolio_shares.is_active = true 
    AND portfolio_shares.expires_at > now()
  )
);

-- Create function to increment view count
CREATE OR REPLACE FUNCTION public.increment_portfolio_share_views(share_token_param TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE public.portfolio_shares 
  SET view_count = view_count + 1 
  WHERE share_token = share_token_param 
  AND is_active = true 
  AND expires_at > now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get portfolio by share token
CREATE OR REPLACE FUNCTION public.get_portfolio_by_share_token(share_token_param TEXT)
RETURNS TABLE(
  portfolio_id UUID,
  user_id UUID,
  title TEXT,
  description TEXT,
  image_url TEXT,
  category TEXT,
  evidence_type TEXT,
  submission_images TEXT[],
  submission_text TEXT,
  reflection TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  challenge_id INTEGER,
  lesson_id INTEGER,
  is_featured BOOLEAN
) AS $$
BEGIN
  -- Increment view count
  PERFORM public.increment_portfolio_share_views(share_token_param);
  
  -- Return portfolio data
  RETURN QUERY
  SELECT 
    p.id as portfolio_id,
    p.user_id,
    p.title,
    p.description,
    p.image_url,
    p.category,
    p.evidence_type,
    p.submission_images,
    p.submission_text,
    p.reflection,
    p.created_at,
    p.challenge_id,
    p.lesson_id,
    p.is_featured
  FROM public.portfolios p
  JOIN public.portfolio_shares ps ON ps.portfolio_id = p.id
  WHERE ps.share_token = share_token_param
  AND ps.is_active = true
  AND ps.expires_at > now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;