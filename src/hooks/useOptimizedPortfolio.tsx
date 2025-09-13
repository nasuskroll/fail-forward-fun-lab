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

// Optimized basic portfolio data query - only essential fields for grid view
const fetchBasicPortfolioData = async (userId: string): Promise<PortfolioItem[]> => {
  try {
    // Fetch challenge completions with minimal fields
    const { data: challengeData, error: challengeError } = await supabase
      .from('challenge_completions')
      .select('id, user_id, challenge_id, evidence_type, completed_at')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(20);

    if (challengeError) throw challengeError;

    // Fetch lesson completions with minimal fields
    const { data: lessonData, error: lessonError } = await supabase
      .from('lesson_completions')
      .select('id, user_id, lesson_id, completed_at')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(20);

    if (lessonError) throw lessonError;

    // Transform challenge data
    const challengeItems: PortfolioItem[] = (challengeData || []).map(item => ({
      id: item.id,
      user_id: item.user_id,
      title: getChallengeTitle(item.challenge_id),
      category: getChallengeCategory(item.challenge_id),
      challenge_id: item.challenge_id,
      is_featured: false,
      created_at: item.completed_at,
      updated_at: item.completed_at,
      evidence_type: item.evidence_type,
      submission_images: [],
      reflection: '',
      submission_files: []
    }));

    // Transform lesson data
    const lessonItems: PortfolioItem[] = (lessonData || []).map(item => ({
      id: item.id,
      user_id: item.user_id,
      title: getLessonTitle(item.lesson_id),
      category: getLessonCategory(item.lesson_id),
      lesson_id: item.lesson_id,
      is_featured: false,
      created_at: item.completed_at,
      updated_at: item.completed_at,
      evidence_type: 'written',
      submission_images: [],
      reflection: '',
      submission_files: []
    }));

    return [...challengeItems, ...lessonItems].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  } catch (error) {
    console.error('Error fetching basic portfolio data:', error);
    return [];
  }
};

// Fetch detailed data for a specific portfolio item (for modal)
const fetchDetailedPortfolioItem = async (item: PortfolioItem): Promise<PortfolioItem> => {
  try {
    if (item.challenge_id) {
      // Fetch full challenge completion data
      const { data, error } = await supabase
        .from('challenge_completions')
        .select('submission_text, submission_images, reflection')
        .eq('id', item.id)
        .single();

      if (error) throw error;

      return {
        ...item,
        description: data?.submission_text || '',
        submission_images: data?.submission_images || [],
        reflection: data?.reflection || '',
        image_url: data?.submission_images?.[0]
      };
    } else if (item.lesson_id) {
      // Fetch lesson reflections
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
        description: 'Lesson reflection and learning outcomes',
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
    queryFn: () => fetchBasicPortfolioData(userId!),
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