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
        
        // Step 2: Try to fetch portfolio items (don't fail if this errors)
        console.log('Fetching portfolio items for user:', profileData.id);
        
        try {
          // Use AbortController for proper timeout handling
          const abortController = new AbortController();
          const timeoutId = setTimeout(() => {
            console.log('RPC timeout reached, aborting...');
            abortController.abort();
          }, 10000); // 10 second timeout
          
          const { data: portfolioData, error: portfolioError } = await supabase
            .rpc('get_public_portfolio_by_username', { 
              username_param: username.toLowerCase() 
            })
            .abortSignal(abortController.signal)
            .limit(100);
          
          clearTimeout(timeoutId);

          if (portfolioError) {
            console.error('RPC error:', portfolioError);
            throw portfolioError;
          }
          
          if (portfolioData && portfolioData.length > 0) {
            console.log('✓ RPC successful, fetched', portfolioData.length, 'items');
            // Cast reflections from Json to Record<string, string>
            const typedPortfolioData = portfolioData.map((item: any) => ({
              ...item,
              reflections: item.reflections as Record<string, string> | null
            }));
            setPortfolioItems(typedPortfolioData);
            setPortfolioError(null);
          } else {
            console.log('RPC returned no data, setting empty array');
            setPortfolioItems([]);
            setPortfolioError(null);
          }
        } catch (rpcError: any) {
          // RPC failed or timed out, try fallback
          console.log('RPC failed, attempting fallback query...');
          setPortfolioError('Initial portfolio load failed, trying alternative method...');
          
          try {
            const [challengesResult, lessonsResult] = await Promise.all([
              supabase
                .from('challenge_completions')
                .select('*')
                .eq('user_id', profileData.id)
                .order('completed_at', { ascending: false }),
              supabase
                .from('lesson_completions')
                .select('id, user_id, lesson_id, completed_at')
                .eq('user_id', profileData.id)
                .order('completed_at', { ascending: false })
            ]);

            if (challengesResult.error) {
              console.error('Challenges query error:', challengesResult.error);
              throw challengesResult.error;
            }
            if (lessonsResult.error) {
              console.error('Lessons query error:', lessonsResult.error);
              throw lessonsResult.error;
            }

            // Fetch reflections for lessons
            const lessonIds = lessonsResult.data?.map(l => l.lesson_id) || [];
            let reflectionsData: any = {};
            
            if (lessonIds.length > 0) {
              const { data: reflections } = await supabase
                .from('lesson_reflections')
                .select('lesson_id, question_id, response')
                .eq('user_id', profileData.id)
                .in('lesson_id', lessonIds);
              
              // Group reflections by lesson_id
              reflections?.forEach(r => {
                if (!reflectionsData[r.lesson_id]) {
                  reflectionsData[r.lesson_id] = {};
                }
                reflectionsData[r.lesson_id][r.question_id] = r.response;
              });
            }

            // Combine and format data
            const fallbackData = [
              ...(challengesResult.data || []).map(cc => ({
                portfolio_id: cc.id,
                user_id: cc.user_id,
                title: cc.challenge_category || `Challenge ${cc.challenge_id}`,
                description: cc.submission_text,
                image_url: cc.submission_images?.[0] || null,
                category: cc.challenge_category || 'challenge',
                evidence_type: cc.evidence_type,
                submission_images: cc.submission_images,
                submission_text: cc.submission_text,
                reflection: cc.reflection,
                created_at: cc.completed_at,
                challenge_id: cc.challenge_id,
                lesson_id: null,
                is_featured: false,
                reflections: null
              })),
              ...(lessonsResult.data || []).map(lc => ({
                portfolio_id: lc.id,
                user_id: lc.user_id,
                title: `Lesson ${lc.lesson_id}`,
                description: null,
                image_url: null,
                category: 'lesson',
                evidence_type: null,
                submission_images: null,
                submission_text: null,
                reflection: null,
                created_at: lc.completed_at,
                challenge_id: null,
                lesson_id: lc.lesson_id,
                is_featured: false,
                reflections: reflectionsData[lc.lesson_id] || null
              }))
            ];

            console.log('✓ Fallback query successful, fetched', fallbackData.length, 'items');
            setPortfolioItems(fallbackData);
            setPortfolioError(null);
          } catch (fallbackError: any) {
            // Even fallback failed
            console.error('Fallback query also failed:', fallbackError);
            setPortfolioError('Could not load portfolio items. This may be a permissions issue.');
            setPortfolioItems([]);
          }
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