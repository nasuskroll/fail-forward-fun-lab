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

  useEffect(() => {
    const fetchProfile = async () => {
      if (!username) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, username, full_name, email')
          .eq('username', username.toLowerCase())
          .single();

        if (profileError) throw profileError;
        
        setProfile(profileData);
        
        // Fetch portfolio with reflections using the new function
        const { data: portfolioData, error: portfolioError } = await supabase
          .rpc('get_public_portfolio_by_username', { username_param: username.toLowerCase() });

        if (portfolioError) {
          console.error('Error fetching portfolio:', portfolioError);
        } else if (portfolioData) {
          // Cast reflections from Json to Record<string, string>
          const typedPortfolioData = portfolioData.map(item => ({
            ...item,
            reflections: item.reflections as Record<string, string> | null
          }));
          setPortfolioItems(typedPortfolioData);
        }
        
        setError(null);
      } catch (err: any) {
        console.error('Error fetching public profile:', err);
        setError(err.message || 'Profile not found');
        setProfile(null);
        setPortfolioItems(undefined);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  return { profile, portfolioItems, loading, error };
};
