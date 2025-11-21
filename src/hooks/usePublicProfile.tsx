import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PublicProfile {
  id: string;
  username: string;
  full_name: string;
  email: string;
}

export interface PublicPortfolioItem {
  portfolio_id: string;
  user_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string;
  evidence_type: string | null;
  submission_images: string[] | null;
  submission_text: string | null;
  reflection: string | null;
  created_at: string;
  challenge_id: number | null;
  lesson_id: number | null;
  is_featured: boolean;
  reflections: Record<string, string> | null;
}

export const usePublicProfile = (username?: string) => {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [portfolioItems, setPortfolioItems] = useState<PublicPortfolioItem[] | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!username) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Step 1: Fetch profile (if this fails, the whole function should fail)
        console.log('Fetching profile for username:', username);
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, username, full_name, email')
          .eq('username', username.toLowerCase())
          .single();

        if (profileError) {
          console.error('Profile fetch failed:', profileError);
          throw profileError;
        }
        
        console.log('✓ Profile fetched successfully:', profileData.username);
        setProfile(profileData);
        setError(null);
        
        try {
          console.log('Fetching portfolio items via RPC for user:', profileData.id);

          const { data: portfolioData, error: portfolioError } = await supabase
            .rpc('get_public_portfolio_by_username', {
              username_param: username.toLowerCase(),
            })
            .limit(100);

          if (portfolioError) {
            console.error('RPC error while loading public portfolio:', portfolioError);
            setPortfolioError('Could not load portfolio items. Please try again later.');
            setPortfolioItems([]);
            return;
          }

          if (portfolioData && portfolioData.length > 0) {
            console.log('✓ RPC successful, fetched', portfolioData.length, 'public items');
            const typedPortfolioData = portfolioData.map((item: any) => ({
              ...item,
              reflections: item.reflections as Record<string, string> | null,
            }));
            setPortfolioItems(typedPortfolioData);
            setPortfolioError(null);
          } else {
            console.log('RPC returned no data for public portfolio, setting empty array');
            setPortfolioItems([]);
            setPortfolioError(null);
          }
        } catch (rpcError: any) {
          console.error('Unexpected error while loading public portfolio via RPC:', rpcError);
          setPortfolioError('Could not load portfolio items. Please try again later.');
          setPortfolioItems([]);
        }
      } catch (err: any) {
        // This only catches profile fetch errors
        console.error('✗ Profile fetch error:', err);
        setError(err.message || 'Profile not found');
        setProfile(null);
        setPortfolioItems(undefined);
      } finally {
        console.log('Setting loading to false');
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  return { profile, portfolioItems, loading, error, portfolioError };
};