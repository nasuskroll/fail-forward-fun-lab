import { useOptimizedUserData } from './useOptimizedUserData';

export const useEvidenceTracking = () => {
  const { evidenceStats, challengeTypeStats, loading, getEvidenceProgress, getCategoryProgress, refreshData } = useOptimizedUserData();

  return {
    evidenceStats,
    challengeTypeStats,
    loading,
    getEvidenceProgress,
    getCategoryProgress,
    refreshStats: refreshData
  };
};