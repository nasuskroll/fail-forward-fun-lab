import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getChallengeTitle, getChallengeCategory } from '@/utils/challengeTitles';
import { getLessonTitle, getLessonCategory } from '@/hooks/useLessonReflectionQuestions';

export interface PortfolioItem {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  image_url?: string;
  category: string;
  challenge_id?: number;
  lesson_id?: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  evidence_type?: string;
  submission_images?: string[];
  reflection?: string;
  submission_files?: string[];
  submission_text?: string;
  reflection_questions?: Record<string, string>;
}

// Enhanced portfolio data query - fetch complete data including submission content
const fetchBasicPortfolioData = async (userId: string): Promise<PortfolioItem[]> => {
  try {
    console.log('Fetching enhanced portfolio data for user:', userId);
    
    // Fetch challenge completions with all necessary fields
    const { data: challengeData, error: challengeError } = await supabase
      .from('challenge_completions')
      .select('id, user_id, challenge_id, evidence_type, completed_at, submission_text, submission_images, reflection')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(100);

    if (challengeError) throw challengeError;

    // Fetch lesson completions with all necessary fields  
    const { data: lessonData, error: lessonError } = await supabase
      .from('lesson_completions')
      .select('id, user_id, lesson_id, completed_at')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(100);

    if (lessonError) throw lessonError;

    // Transform challenge data with proper content handling
    const challengeItems: PortfolioItem[] = (challengeData || []).map(item => {
      let cleanedImages: string[] = [];
      
          // Handle submission_images properly
          try {
            if (item.submission_images) {
              if (Array.isArray(item.submission_images)) {
                cleanedImages = item.submission_images.filter(img => img && img.length > 0);
              } else if (typeof item.submission_images === 'string') {
                try {
                  const parsed = JSON.parse(item.submission_images);
                  cleanedImages = Array.isArray(parsed) ? parsed.filter(img => img && img.length > 0) : [];
                } catch {
                  // If JSON parsing fails, treat as single URL
                  const strValue = item.submission_images as string;
                  if (strValue.startsWith('http') || strValue.startsWith('data:') || strValue.startsWith('blob:')) {
                    cleanedImages = [strValue];
                  }
                }
              }
            }
          } catch (error) {
            console.warn('Failed to process submission_images for challenge:', item.id, error);
            cleanedImages = [];
          }

      return {
        id: item.id,
        user_id: item.user_id,
        title: getChallengeTitle(item.challenge_id),
        description: item.submission_text || '',
        category: getChallengeCategory(item.challenge_id),
        challenge_id: item.challenge_id,
        is_featured: false,
        created_at: item.completed_at,
        updated_at: item.completed_at,
        evidence_type: item.evidence_type || 'written',
        submission_images: cleanedImages,
        reflection: item.reflection || '',
        submission_files: cleanedImages,
        submission_text: item.submission_text || '',
        image_url: cleanedImages[0] || undefined
      };
    });

    // OPTIMIZED: Batch fetch ALL reflections for ALL lessons in ONE query (fixes N+1 problem)
    const lessonIds = (lessonData || []).map(item => item.lesson_id);
    let reflectionsByLesson: Record<number, Record<string, string>> = {};
    
    if (lessonIds.length > 0) {
      try {
        const { data: allReflections, error: reflectionError } = await supabase
          .from('lesson_reflections')
          .select('lesson_id, question_id, response')
          .eq('user_id', userId)
          .in('lesson_id', lessonIds);

        if (!reflectionError && allReflections) {
          // Group reflections by lesson_id in memory
          allReflections.forEach(ref => {
            if (!reflectionsByLesson[ref.lesson_id]) {
              reflectionsByLesson[ref.lesson_id] = {};
            }
            reflectionsByLesson[ref.lesson_id][ref.question_id] = ref.response;
          });
        } else if (reflectionError) {
          console.warn('Failed to fetch lesson reflections, continuing without them:', reflectionError);
        }
      } catch (error) {
        console.warn('Error batch-fetching reflections, continuing without them:', error);
      }
    }

    // Transform lesson data with pre-fetched reflections (no more individual queries!)
    const lessonItems: PortfolioItem[] = (lessonData || []).map(item => {
      return {
        id: item.id,
        user_id: item.user_id,
        title: getLessonTitle(item.lesson_id),
        description: 'Lesson reflection and learning outcomes',
        category: getLessonCategory(item.lesson_id),
        lesson_id: item.lesson_id,
        is_featured: false,
        created_at: item.completed_at,
        updated_at: item.completed_at,
        evidence_type: 'written',
        submission_images: [],
        reflection: '',
        submission_files: [],
        submission_text: '',
        reflection_questions: reflectionsByLesson[item.lesson_id] || {}
      };
    });

    const allItems = [...challengeItems, ...lessonItems].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    console.log('Successfully fetched portfolio data:', allItems.length, 'items');
    allItems.forEach((item, index) => {
      console.log(`Item ${index + 1}:`, {
        title: item.title,
        category: item.category,
        evidence_type: item.evidence_type,
        has_submission_images: !!(item.submission_images && item.submission_images.length > 0),
        has_submission_text: !!item.submission_text,
        has_reflection: !!item.reflection,
        has_reflection_questions: !!(item.reflection_questions && Object.keys(item.reflection_questions).length > 0)
      });
    });
    return allItems;

  } catch (error) {
    console.error('Error fetching enhanced portfolio data:', error);
    return [];
  }
};

// Enhanced detailed data fetching - now less needed since basic fetch is comprehensive
const fetchDetailedPortfolioItem = async (item: PortfolioItem): Promise<PortfolioItem> => {
  try {
    // Since our basic fetch now includes most data, only fetch if missing key content
    const needsDetailedFetch = !item.submission_text && !item.submission_images?.length && !item.reflection_questions;
    
    if (!needsDetailedFetch) {
      return item; // Already has the data we need
    }

    if (item.challenge_id) {
      // Fetch any missing challenge completion data
      const { data, error } = await supabase
        .from('challenge_completions')
        .select('submission_text, submission_images, reflection')
        .eq('id', item.id)
        .single();

      if (error) throw error;

      // Process submission_images properly
      let cleanedImages: string[] = [];
      try {
        if (data?.submission_images) {
          if (Array.isArray(data.submission_images)) {
            cleanedImages = data.submission_images.filter(img => img && img.length > 0);
          } else if (typeof data.submission_images === 'string') {
            try {
              const parsed = JSON.parse(data.submission_images);
              cleanedImages = Array.isArray(parsed) ? parsed.filter(img => img && img.length > 0) : [];
            } catch {
              const strValue = data.submission_images as string;
              if (strValue.startsWith('http') || strValue.startsWith('data:') || strValue.startsWith('blob:')) {
                cleanedImages = [strValue];
              }
            }
          }
        }
      } catch (error) {
        console.warn('Failed to process submission_images:', error);
        cleanedImages = [];
      }

      return {
        ...item,
        description: data?.submission_text || item.description || '',
        submission_text: data?.submission_text || '',
        submission_images: cleanedImages,
        reflection: data?.reflection || '',
        image_url: cleanedImages[0] || item.image_url,
        submission_files: cleanedImages
      };
    } else if (item.lesson_id && !item.reflection_questions) {
      // Fetch lesson reflections if not already present
      const { data, error } = await supabase
        .from('lesson_reflections')
        .select('question_id, response')
        .eq('user_id', item.user_id)
        .eq('lesson_id', item.lesson_id);

      if (error) throw error;

      const reflection_questions: Record<string, string> = {};
      (data || []).forEach(ref => {
        reflection_questions[ref.question_id] = ref.response;
      });

      return {
        ...item,
        reflection_questions
      };
    }

    return item;
  } catch (error) {
    console.error('Error fetching detailed portfolio item:', error);
    return item;
  }
};

export const useOptimizedPortfolio = (sharedUserId?: string) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const userId = sharedUserId || user?.id;

  // Basic portfolio data query with caching
  const {
    data: portfolioItems = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['portfolio', userId],
    queryFn: () => {
      console.log('📁 Fetching portfolio data for user:', userId);
      return fetchBasicPortfolioData(userId!);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Mutation for adding to portfolio
  const addToPortfolioMutation = useMutation({
    mutationFn: async (portfolioData: {
      title: string;
      description: string;
      imageUrl?: string;
      category: string;
      challengeId?: number;
      lessonId?: number;
      evidenceType?: string;
      submissionImages?: string[];
      reflection?: string;
    }) => {
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('portfolios')
        .insert({
          user_id: user.id,
          title: portfolioData.title,
          description: portfolioData.description,
          image_url: portfolioData.imageUrl,
          category: portfolioData.category,
          challenge_id: portfolioData.challengeId,
          lesson_id: portfolioData.lessonId,
          evidence_type: portfolioData.evidenceType,
          submission_images: portfolioData.submissionImages,
          reflection: portfolioData.reflection
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio', userId] });
      toast({
        title: "Added to Portfolio! 📁",
        description: "Your work has been successfully added to your portfolio.",
      });
    },
    onError: (error) => {
      console.error('Error adding to portfolio:', error);
      toast({
        title: "Error",
        description: "Failed to add to portfolio. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Function to get detailed data for modal
  const getDetailedItem = async (item: PortfolioItem): Promise<PortfolioItem> => {
    const cached = queryClient.getQueryData(['portfolio-detail', item.id]);
    if (cached) return cached as PortfolioItem;

    const detailed = await fetchDetailedPortfolioItem(item);
    queryClient.setQueryData(['portfolio-detail', item.id], detailed);
    return detailed;
  };

  return {
    portfolioItems,
    loading: isLoading,
    error,
    addToPortfolio: addToPortfolioMutation.mutate,
    getDetailedItem,
    refetch: () => queryClient.invalidateQueries({ queryKey: ['portfolio', userId] })
  };
};