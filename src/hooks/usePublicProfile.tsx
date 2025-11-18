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
        setError(null);
        
        // Try to fetch portfolio items (but don't fail the whole page if this errors)
        try {
          // Create a timeout promise
          const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Portfolio fetch timeout')), 10000); // 10 second timeout
          });
          
          // Fetch portfolio with reflections using the new function with explicit limit and timeout
          const portfolioPromise = supabase
            .rpc('get_public_portfolio_by_username', { username_param: username.toLowerCase() })
            .limit(100);
          
          try {
            const { data: portfolioData, error: portfolioError } = await Promise.race([
              portfolioPromise,
              timeoutPromise
            ]) as any;

            if (portfolioError) {
              console.error('Error fetching portfolio:', portfolioError);
              throw portfolioError;
            } else if (portfolioData) {
              console.log('Successfully fetched portfolio items:', portfolioData.length);
              // Cast reflections from Json to Record<string, string>
              const typedPortfolioData = portfolioData.map((item: any) => ({
                ...item,
                reflections: item.reflections as Record<string, string> | null
              }));
              setPortfolioItems(typedPortfolioData);
            } else {
              // If no data returned, set empty array
              setPortfolioItems([]);
            }
          } catch (rpcError: any) {
            console.error('RPC call failed, attempting fallback query:', rpcError);
            
            // Fallback: Fetch data directly from tables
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

            if (challengesResult.error) throw challengesResult.error;
            if (lessonsResult.error) throw lessonsResult.error;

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

            console.log('Fallback query successful, fetched items:', fallbackData.length);
            setPortfolioItems(fallbackData);
          }
        } catch (portfolioError: any) {
          // Log portfolio fetch errors but don't fail the whole page
          console.error('Failed to fetch portfolio items:', portfolioError);
          setPortfolioItems([]); // Set empty array so page still renders
        }
      } catch (err: any) {
        // This only catches profile fetch errors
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
