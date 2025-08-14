import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { usePortfolio } from '@/hooks/usePortfolio';
import { useCelebration } from '@/hooks/useCelebration';

// Import challenge data to get titles
const challengeCategories = {
  sales: {
    title: "Sales & Revenue",
    challenges: [
      {
        id: 1,
        title: "Turn $20 into $200 in 1 Hour",
      },
      {
        id: 2,
        title: "Sell Lemonade & Then the Empty Cups",
      },
      {
        id: 3,
        title: "Trade a Paperclip Up",
      },
      {
        id: 4,
        title: "Barter a Pack of Starburst for Breakfast",
      },
      {
        id: 5,
        title: "Thrift Store Flip",
      },
      {
        id: 6,
        title: "Create & Sell a Simple Product",
      },
      {
        id: 7,
        title: "Commission Partnership",
      },
      {
        id: 8,
        title: "Service for $50+",
      },
      {
        id: 9,
        title: "Food Donation Party",
      },
      {
        id: 10,
        title: "Used Item Sale",
      },
      {
        id: 11,
        title: "Digital Product Creation",
      },
      {
        id: 12,
        title: "Cause Donation Campaign",
      }
    ]
  },
  marketing: {
    title: "Social Media Marketing",
    challenges: [
      {
        id: 13,
        title: "Daily Content for a Week",
      },
      {
        id: 14,
        title: "Celebrity Response Challenge",
      },
      {
        id: 15,
        title: "Create a Viral Challenge",
      },
      {
        id: 16,
        title: "One-Day Contest",
      },
      {
        id: 17,
        title: "Stranger Selfie Campaign",
      },
      {
        id: 18,
        title: "Entrepreneurship Meme",
      },
      {
        id: 19,
        title: "A/B Test Content",
      }
    ]
  }
};

const getChallengeTitle = (challengeId: number): string => {
  for (const category of Object.values(challengeCategories)) {
    const challenge = category.challenges.find(c => c.id === challengeId);
    if (challenge) {
      return challenge.title;
    }
  }
  return `Challenge ${challengeId}`;
};

export const useChallengeProgress = () => {
  const [completedChallenges, setCompletedChallenges] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const { addToPortfolio } = usePortfolio();
  const { triggerCelebration } = useCelebration();

  useEffect(() => {
    if (user) {
      fetchCompletedChallenges();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchCompletedChallenges = async () => {
    const retryOperation = async (operation: () => Promise<any>, maxRetries = 3) => {
      for (let i = 0; i < maxRetries; i++) {
        try {
          return await operation();
        } catch (error: any) {
          if (i === maxRetries - 1 || !error.code || error.code !== '57014') {
            throw error;
          }
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    };

    try {
      const data = await retryOperation(async () => {
        const { data, error } = await supabase
          .from('challenge_completions')
          .select('challenge_id')
          .eq('user_id', user?.id);

        if (error) throw error;
        return data;
      });

      setCompletedChallenges(data?.map(item => item.challenge_id) || []);
    } catch (error) {
      console.error('Error fetching completed challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  const markChallengeComplete = async (
    challengeId: number,
    submissionText?: string,
    submissionImages?: string[],
    reflection?: string,
    evidenceType?: string,
    challengeCategory?: string
  ) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to track your progress.",
        variant: "destructive",
      });
      return false;
    }

    // Trigger celebration immediately for better UX
    triggerCelebration(challengeId);

    try {
      // Retry logic for database operations
      const retryOperation = async (operation: () => Promise<any>, maxRetries = 3) => {
        for (let i = 0; i < maxRetries; i++) {
          try {
            return await operation();
          } catch (error: any) {
            if (i === maxRetries - 1 || !error.code || error.code !== '57014') {
              throw error;
            }
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
          }
        }
      };

      // Save challenge completion with retry
      await retryOperation(async () => {
        const { error } = await supabase
          .from('challenge_completions')
          .upsert({
            user_id: user.id,
            challenge_id: challengeId,
            submission_text: submissionText,
            submission_images: submissionImages,
            reflection: reflection,
            evidence_type: evidenceType,
            challenge_category: challengeCategory,
          });
        if (error) throw error;
      });

      setCompletedChallenges(prev => [...new Set([...prev, challengeId])]);
      
      // Add to portfolio if submission has content
      if (submissionText || submissionImages?.length || reflection) {
        const challengeTitle = getChallengeTitle(challengeId);
        try {
          await retryOperation(async () => {
            return await addToPortfolio(
              challengeTitle,
              submissionText || '',
              submissionImages?.[0],
              'challenge',
              challengeId,
              undefined,
              evidenceType,
              submissionImages,
              reflection
            );
          });
        } catch (portfolioError) {
          console.error('Portfolio save failed, but challenge completion succeeded:', portfolioError);
        }
      }

      toast({
        title: "Challenge Complete! 🎉",
        description: "Your submission has been saved!",
      });
      
      return true;
    } catch (error) {
      console.error('Error marking challenge complete:', error);
      toast({
        title: "Error",
        description: "Failed to save submission. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const getChallengeSubmissions = async (challengeId: number) => {
    if (!user) return [];

    // Only allow viewing submissions if user has completed the challenge
    if (!completedChallenges.includes(challengeId)) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('challenge_completions')
        .select(`
          id,
          user_id,
          submission_text,
          submission_images,
          reflection,
          completed_at
        `)
        .eq('challenge_id', challengeId)
        .order('completed_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching challenge submissions:', error);
      return [];
    }
  };

  return {
    completedChallenges,
    loading,
    markChallengeComplete,
    getChallengeSubmissions,
    isChallengeComplete: (challengeId: number) => completedChallenges.includes(challengeId),
  };
};