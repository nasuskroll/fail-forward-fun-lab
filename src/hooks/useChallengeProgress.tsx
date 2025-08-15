import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { usePortfolio } from '@/hooks/usePortfolio';
import { useGlobalCelebration } from '@/contexts/CelebrationContext';
import { useEvidenceTracking } from '@/hooks/useEvidenceTracking';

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
        title: "Trade a paperclip up as many times as possible within an hour",
      },
      {
        id: 4,
        title: "Barter a pack of Starburst for a full breakfast",
      },
      {
        id: 5,
        title: "Collect as many food donations as possible in an hour and host a party",
      },
      {
        id: 6,
        title: "Sell an item you own but no longer use, documenting how price negotiation played a role",
      },
      {
        id: 7,
        title: "Buy a thrift store item and resell it for a profit within 24 hours",
      },
      {
        id: 8,
        title: "Create and sell a simple product (stickers, keychains, handmade bracelets, etc.)",
      },
      {
        id: 9,
        title: "Partner with a local business to sell their product on commission",
      },
      {
        id: 10,
        title: "Sell digital products (e.g., a guide, template, or printable)",
      },
      {
        id: 11,
        title: "Try to get people to donate to a cause of your choice using only your pitch",
      },
      {
        id: 12,
        title: "Offer a service (e.g., car wash, dog walking, tutoring) and generate at least $50",
      }
    ]
  },
  marketing: {
    title: "Social Media Marketing",
    challenges: [
      {
        id: 13,
        title: "Post content daily for a week, analyzing engagement and making data-driven adjustments",
      },
      {
        id: 14,
        title: "Attempt to get a verified celebrity to respond to your social media post in an hour",
      },
      {
        id: 15,
        title: "Create a viral challenge and get as many people as possible to participate",
      },
      {
        id: 16,
        title: "Run a one-day contest to grow social media engagement",
      },
      {
        id: 17,
        title: "Get as many strangers as possible to take selfies with you and post with a set hashtag",
      },
      {
        id: 18,
        title: "Create a meme related to entrepreneurship and track its shares",
      },
      {
        id: 19,
        title: "Make a product advertisement video and compare engagement between different styles",
      },
      {
        id: 20,
        title: "Get people to trade shirts with you (goal: trade five times)",
      },
      {
        id: 21,
        title: "Generate 100 likes/comments on a single post within 24 hours",
      },
      {
        id: 22,
        title: "Grow a brand-new social media account to 1000+ followers within a week",
      },
      {
        id: 23,
        title: "Interview a local entrepreneur and post it as a short-form video",
      },
      {
        id: 24,
        title: "Create a series of \"entrepreneur tip of the day\" posts for one week",
      },
      {
        id: 25,
        title: "A/B test two pieces of content and compare the results",
      }
    ]
  },
  networking: {
    title: "Networking & Negotiation",
    challenges: [
      {
        id: 26,
        title: "Get as many verified celebrities on the phone as possible in an hour",
      },
      {
        id: 27,
        title: "Negotiate a discount at a store and document the experience",
      },
      {
        id: 28,
        title: "Convince a stranger to lend you a unique item for 24 hours",
      },
      {
        id: 29,
        title: "Collect ten semi-ridiculous items from strangers",
      },
      {
        id: 30,
        title: "Convince a local business to sponsor a mini-event or giveaway",
      },
      {
        id: 31,
        title: "Partner with an influencer or small business to cross-promote on social media",
      },
      {
        id: 32,
        title: "Find a mentor and document a 15-minute conversation with them about entrepreneurship",
      },
      {
        id: 33,
        title: "Pitch yourself to be featured on someone else's platform",
      }
    ]
  },
  creativity: {
    title: "Creativity & Problem-Solving",
    challenges: [
      {
        id: 34,
        title: "Complete a 1000-piece puzzle in one hour using only teamwork and strategy",
      },
      {
        id: 35,
        title: "Use AI tools to generate an innovative business idea and pitch it",
      },
      {
        id: 36,
        title: "Reverse-engineer a failed social media campaign and improve it",
      },
      {
        id: 37,
        title: "Design and launch a one-day marketing stunt that captures attention",
      },
      {
        id: 38,
        title: "Host a pop-up experience that markets an imaginary product",
      },
      {
        id: 39,
        title: "Create a humorous fake product and make a commercial for it",
      },
      {
        id: 40,
        title: "Build a mini escape room experience using items from your house",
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
  const { triggerCelebration } = useGlobalCelebration();
  const { refreshStats } = useEvidenceTracking();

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

    // Check if challenge is already completed
    if (completedChallenges.includes(challengeId)) {
      toast({
        title: "Already Completed",
        description: "You have already completed this challenge!",
        variant: "default",
      });
      return false;
    }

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
          .insert({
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

      // Trigger celebration after successful database save
      console.log('Triggering celebration for challenge:', challengeId);
      triggerCelebration(challengeId);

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
      
      // Refresh evidence tracking stats
      refreshStats();
      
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