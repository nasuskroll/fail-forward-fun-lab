import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useEvidenceTracking = () => {
  const [evidenceStats, setEvidenceStats] = useState({
    photo: 0,
    video: 0,
    written: 0,
    social: 0,
    free: 0
  });
  const [challengeTypeStats, setChallengeTypeStats] = useState({
    sales: 0,
    marketing: 0,
    networking: 0,
    creativity: 0
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchEvidenceStats();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchEvidenceStats = async () => {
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
          .select('challenge_id, evidence_type, challenge_category')
          .eq('user_id', user?.id);

        if (error) throw error;
        return data;
      });

      // Count evidence types with overflow to free choice
      const evidenceCounts = {
        photo: 0,
        video: 0,
        written: 0,
        social: 0,
        free: 0
      };

      // Count challenge categories
      const categoryCounts = {
        sales: 0,
        marketing: 0,
        networking: 0,
        creativity: 0
      };

      // First pass: count all evidence types
      const rawCounts = {
        photo: 0,
        video: 0,
        written: 0,
        social: 0,
        free: 0
      };

      data?.forEach(completion => {
        // Map challenge ID to category if not provided
        let category = completion.challenge_category;
        if (!category && completion.challenge_id) {
          if (completion.challenge_id <= 12) category = 'sales';
          else if (completion.challenge_id <= 25) category = 'marketing';
          else if (completion.challenge_id <= 33) category = 'networking';
          else if (completion.challenge_id <= 40) category = 'creativity';
        }
        
        if (completion.evidence_type && rawCounts.hasOwnProperty(completion.evidence_type)) {
          rawCounts[completion.evidence_type as keyof typeof rawCounts]++;
        }
        if (category && categoryCounts.hasOwnProperty(category)) {
          categoryCounts[category as keyof typeof categoryCounts]++;
        }
      });

      // Second pass: apply overflow logic (excess goes to free choice)
      const requiredPerType = 3;
      evidenceCounts.photo = Math.min(rawCounts.photo, requiredPerType);
      evidenceCounts.video = Math.min(rawCounts.video, requiredPerType);
      evidenceCounts.written = Math.min(rawCounts.written, requiredPerType);
      evidenceCounts.social = Math.min(rawCounts.social, requiredPerType);
      evidenceCounts.free = rawCounts.free;

      // Add overflow from other categories to free choice
      const overflowPhoto = Math.max(0, rawCounts.photo - requiredPerType);
      const overflowVideo = Math.max(0, rawCounts.video - requiredPerType);
      const overflowWritten = Math.max(0, rawCounts.written - requiredPerType);
      const overflowSocial = Math.max(0, rawCounts.social - requiredPerType);
      
      evidenceCounts.free += overflowPhoto + overflowVideo + overflowWritten + overflowSocial;

      setEvidenceStats(evidenceCounts);
      setChallengeTypeStats(categoryCounts);
    } catch (error) {
      console.error('Error fetching evidence stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEvidenceProgress = () => {
    const requiredPerType = 3;
    const freeChoiceRequired = 8;
    return {
      photo: {
        count: evidenceStats.photo,
        required: requiredPerType,
        percentage: Math.min((evidenceStats.photo / requiredPerType) * 100, 100)
      },
      video: {
        count: evidenceStats.video,
        required: requiredPerType,
        percentage: Math.min((evidenceStats.video / requiredPerType) * 100, 100)
      },
      written: {
        count: evidenceStats.written,
        required: requiredPerType,
        percentage: Math.min((evidenceStats.written / requiredPerType) * 100, 100)
      },
      social: {
        count: evidenceStats.social,
        required: requiredPerType,
        percentage: Math.min((evidenceStats.social / requiredPerType) * 100, 100)
      },
      free: {
        count: evidenceStats.free,
        required: freeChoiceRequired,
        percentage: Math.min((evidenceStats.free / freeChoiceRequired) * 100, 100)
      }
    };
  };

  const getCategoryProgress = () => {
    const categoryRequirements = {
      sales: 3,
      marketing: 5,
      networking: 3,
      creativity: 3
    };

    return Object.entries(challengeTypeStats).reduce((acc, [category, count]) => {
      const required = categoryRequirements[category as keyof typeof categoryRequirements];
      acc[category] = {
        count,
        required,
        percentage: Math.min((count / required) * 100, 100),
        completed: count >= required
      };
      return acc;
    }, {} as Record<string, { count: number; required: number; percentage: number; completed: boolean }>);
  };

  return {
    evidenceStats,
    challengeTypeStats,
    loading,
    getEvidenceProgress,
    getCategoryProgress,
    refreshStats: fetchEvidenceStats
  };
};