import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PublicProfile {
  id: string;
  username: string;
  full_name: string;
  email: string;
}

export const usePublicProfile = (username?: string) => {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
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
        const { data, error } = await supabase
          .from('profiles')
          .select('id, username, full_name, email')
          .eq('username', username.toLowerCase())
          .single();

        if (error) throw error;
        
        setProfile(data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching public profile:', err);
        setError(err.message || 'Profile not found');
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  return { profile, loading, error };
};
