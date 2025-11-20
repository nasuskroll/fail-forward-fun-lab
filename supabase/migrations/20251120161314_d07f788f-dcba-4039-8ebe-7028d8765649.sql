-- Grant public execute access to RPC functions
GRANT EXECUTE ON FUNCTION public.get_public_portfolio_by_username(text) TO anon;
GRANT EXECUTE ON FUNCTION public.get_public_portfolio_by_username(text) TO authenticated;