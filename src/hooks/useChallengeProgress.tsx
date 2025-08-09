import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { usePortfolio } from '@/hooks/usePortfolio';

export const useChallengeProgress = () => {
  const [completedChallenges, setCompletedChallenges] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const { addToPortfolio } = usePortfolio();

  useEffect(() => {
    if (user) {
      fetchCompletedChallenges();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchCompletedChallenges = async () => {
    try {
      const { data, error } = await supabase
        .from('challenge_completions')
        .select('challenge_id')
        .eq('user_id', user?.id);

      if (error) throw error;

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

    try {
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

      setCompletedChallenges(prev => [...new Set([...prev, challengeId])]);
      
      // Add to portfolio if submission has content
      if (submissionText || submissionImages?.length) {
        await addToPortfolio(
          `Challenge ${challengeId} Completion`,
          submissionText || '',
          submissionImages?.[0],
          'challenge',
          challengeId
        );
      }

      toast({
        title: "Challenge Complete! 🎉",
        description: "Your submission has been saved and added to your portfolio!",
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