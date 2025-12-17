import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface UserProgressData {
  completedChallenges: number[];
  completedLessons: number[];
  evidenceStats: {
    photo: number;
    video: number;
    written: number;
    social: number;
    free: number;
  };
  challengeTypeStats: {
    sales: number;
    marketing: number;
    networking: number;
    creativity: number;
  };
  userRole: string | null;
  challengeDetails: Array<{
    challenge_id: number;
    evidence_type: string;
    challenge_category: string;
  }>;
}

interface EvidenceProgress {
  count: number;
  required: number;
  percentage: number;
}

interface CategoryProgress {
  count: number;
  required: number;
  percentage: number;
  completed: boolean;
}

interface UserDataContextType extends UserProgressData {
  loading: boolean;
  getEvidenceProgress: Record<string, EvidenceProgress>;
  getCategoryProgress: Record<string, CategoryProgress>;
  refreshData: () => void;
  isChallengeComplete: (challengeId: number) => boolean;
  isLessonComplete: (lessonId: number) => boolean;
}

const defaultData: UserProgressData = {
  completedChallenges: [],
  completedLessons: [],
  evidenceStats: { photo: 0, video: 0, written: 0, social: 0, free: 0 },
  challengeTypeStats: { sales: 0, marketing: 0, networking: 0, creativity: 0 },
  userRole: null,
  challengeDetails: []
};

const UserDataContext = createContext<UserDataContextType | null>(null);

// Cache to prevent redundant API calls
const dataCache = new Map<string, { data: UserProgressData; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const UserDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<UserProgressData>(defaultData);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchAllUserData = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    // Check cache first
    const cacheKey = user.id;
    const cached = dataCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      setData(cached.data);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Single optimized query to get all challenge completion data
      const { data: challengeData, error: challengeError } = await supabase
        .from('challenge_completions')
        .select('challenge_id, evidence_type, challenge_category')
        .eq('user_id', user.id);

      if (challengeError) throw challengeError;

      // Single query to get lesson completions
      const { data: lessonData, error: lessonError } = await supabase
        .from('lesson_completions')
        .select('lesson_id')
        .eq('user_id', user.id);

      if (lessonError) throw lessonError;

      // Single query to get user role
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      // Process evidence stats
      const rawCounts = {
        photo: 0,
        video: 0,
        written: 0,
        social: 0,
        free: 0
      };

      const categoryCounts = {
        sales: 0,
        marketing: 0,
        networking: 0,
        creativity: 0
      };

      challengeData?.forEach(completion => {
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

      // Calculate final evidence stats with overflow
      const requiredPerType = 3;
      const evidenceStats = {
        photo: rawCounts.photo,
        video: rawCounts.video,
        written: rawCounts.written,
        social: rawCounts.social,
        free: rawCounts.free
      };

      // Add overflow to free choice
      const overflowPhoto = Math.max(0, rawCounts.photo - requiredPerType);
      const overflowVideo = Math.max(0, rawCounts.video - requiredPerType);
      const overflowWritten = Math.max(0, rawCounts.written - requiredPerType);
      const overflowSocial = Math.max(0, rawCounts.social - requiredPerType);
      
      evidenceStats.free += overflowPhoto + overflowVideo + overflowWritten + overflowSocial;

      const newData: UserProgressData = {
        completedChallenges: challengeData?.map(item => item.challenge_id) || [],
        completedLessons: lessonData?.map(item => item.lesson_id) || [],
        evidenceStats,
        challengeTypeStats: categoryCounts,
        userRole: profileData?.role || null,
        challengeDetails: challengeData || []
      };

      // Cache the result
      dataCache.set(cacheKey, { data: newData, timestamp: Date.now() });
      setData(newData);

    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchAllUserData();
  }, [fetchAllUserData]);

  // Clear cache when user logs out
  useEffect(() => {
    if (!user) {
      dataCache.clear();
      setData(defaultData);
    }
  }, [user]);

  // Memoized computed values
  const getEvidenceProgress = useMemo(() => {
    const requiredPerType = 3;
    const freeChoiceRequired = 8;
    return {
      photo: {
        count: data.evidenceStats.photo,
        required: requiredPerType,
        percentage: Math.min((data.evidenceStats.photo / requiredPerType) * 100, 100)
      },
      video: {
        count: data.evidenceStats.video,
        required: requiredPerType,
        percentage: Math.min((data.evidenceStats.video / requiredPerType) * 100, 100)
      },
      written: {
        count: data.evidenceStats.written,
        required: requiredPerType,
        percentage: Math.min((data.evidenceStats.written / requiredPerType) * 100, 100)
      },
      social: {
        count: data.evidenceStats.social,
        required: requiredPerType,
        percentage: Math.min((data.evidenceStats.social / requiredPerType) * 100, 100)
      },
      free: {
        count: data.evidenceStats.free,
        required: freeChoiceRequired,
        percentage: Math.min((data.evidenceStats.free / freeChoiceRequired) * 100, 100)
      }
    };
  }, [data.evidenceStats]);

  const getCategoryProgress = useMemo(() => {
    const categoryRequirements = {
      sales: 3,
      marketing: 5,
      networking: 3,
      creativity: 3
    };

    return Object.entries(data.challengeTypeStats).reduce((acc, [category, count]) => {
      const required = categoryRequirements[category as keyof typeof categoryRequirements];
      acc[category] = {
        count,
        required,
        percentage: Math.min((count / required) * 100, 100),
        completed: count >= required
      };
      return acc;
    }, {} as Record<string, CategoryProgress>);
  }, [data.challengeTypeStats]);

  const refreshData = useCallback(() => {
    if (user?.id) {
      // Clear cache for this user to force fresh fetch
      dataCache.delete(user.id);
      fetchAllUserData();
    }
  }, [user?.id, fetchAllUserData]);

  const isChallengeComplete = useCallback((challengeId: number) => 
    data.completedChallenges.includes(challengeId), [data.completedChallenges]);

  const isLessonComplete = useCallback((lessonId: number) => 
    data.completedLessons.includes(lessonId), [data.completedLessons]);

  const value: UserDataContextType = {
    ...data,
    loading,
    getEvidenceProgress,
    getCategoryProgress,
    refreshData,
    isChallengeComplete,
    isLessonComplete
  };

  return (
    <UserDataContext.Provider value={value}>
      {children}
    </UserDataContext.Provider>
  );
};

export const useUserData = (): UserDataContextType => {
  const context = useContext(UserDataContext);
  if (!context) {
    throw new Error('useUserData must be used within a UserDataProvider');
  }
  return context;
};
