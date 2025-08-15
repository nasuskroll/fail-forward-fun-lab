import { useState, useCallback } from 'react';
import { ConfettiType } from '@/components/Celebrations/ConfettiSystem';
import { SoundType } from '@/components/Celebrations/SoundEffects';

interface CelebrationConfig {
  confettiType: ConfettiType;
  soundType: SoundType;
  duration?: number;
  intensity?: 'low' | 'medium' | 'high';
}

interface CelebrationState {
  isActive: boolean;
  confettiType: ConfettiType | null;
  soundType: SoundType | null;
  duration: number;
  intensity: 'low' | 'medium' | 'high';
}

// Map challenge IDs to celebration themes
const challengeCelebrations: Record<number, CelebrationConfig> = {
  1: { confettiType: 'money', soundType: 'money', intensity: 'high' }, // Turn $20 into $200
  2: { confettiType: 'lemon', soundType: 'coin', intensity: 'medium' }, // Lemonade & Cups
  3: { confettiType: 'paperclip', soundType: 'success', intensity: 'medium' }, // Paperclip Trade
  4: { confettiType: 'candy', soundType: 'chime', intensity: 'low' }, // Starburst for Breakfast
  5: { confettiType: 'gift', soundType: 'achievement', intensity: 'medium' }, // Thrift Store Flip
  6: { confettiType: 'star', soundType: 'fanfare', intensity: 'high' }, // Create & Sell Product
  7: { confettiType: 'money', soundType: 'money', intensity: 'medium' }, // Commission Partnership
  8: { confettiType: 'service', soundType: 'success', intensity: 'high' }, // Service for $50+
  9: { confettiType: 'food', soundType: 'celebration', intensity: 'high' }, // Food Donation Party
  10: { confettiType: 'gift', soundType: 'coin', intensity: 'medium' }, // Used Item Sale
  11: { confettiType: 'digital', soundType: 'achievement', intensity: 'high' }, // Digital Product
  12: { confettiType: 'heart', soundType: 'fanfare', intensity: 'high' }, // Cause Donation Campaign
  13: { confettiType: 'social', soundType: 'chime', intensity: 'medium' }, // Daily Content
  14: { confettiType: 'viral', soundType: 'whoosh', intensity: 'high' }, // Celebrity Response
  15: { confettiType: 'viral', soundType: 'celebration', intensity: 'high' }, // Viral Challenge
  16: { confettiType: 'trophy', soundType: 'fanfare', intensity: 'medium' }, // One-Day Contest
  17: { confettiType: 'social', soundType: 'pop', intensity: 'medium' }, // Stranger Selfie
  18: { confettiType: 'viral', soundType: 'success', intensity: 'low' }, // Entrepreneurship Meme
  19: { confettiType: 'digital', soundType: 'achievement', intensity: 'medium' }, // A/B Test Content
  20: { confettiType: 'social', soundType: 'chime', intensity: 'medium' }, // Networking: Connect & Interview
  21: { confettiType: 'heart', soundType: 'fanfare', intensity: 'high' }, // Networking: Mentor Meeting
  22: { confettiType: 'social', soundType: 'success', intensity: 'medium' }, // Networking: Professional Group
  23: { confettiType: 'trophy', soundType: 'achievement', intensity: 'high' }, // Networking: Industry Event
  24: { confettiType: 'social', soundType: 'chime', intensity: 'medium' }, // Networking: LinkedIn Outreach
  25: { confettiType: 'heart', soundType: 'celebration', intensity: 'high' }, // Networking: Informational Interview
  26: { confettiType: 'social', soundType: 'fanfare', intensity: 'high' }, // Networking: Build Your Network
};

export const useCelebration = () => {
  const [celebrationState, setCelebrationState] = useState<CelebrationState>({
    isActive: false,
    confettiType: null,
    soundType: null,
    duration: 3000,
    intensity: 'medium'
  });

  const triggerCelebration = useCallback((challengeId?: number, customConfig?: Partial<CelebrationConfig>) => {
    // Get celebration config based on challenge ID or use custom config
    const config = challengeId 
      ? challengeCelebrations[challengeId] 
      : { confettiType: 'star' as ConfettiType, soundType: 'success' as SoundType };
    
    const finalConfig = { ...config, ...customConfig };

    setCelebrationState({
      isActive: true,
      confettiType: finalConfig.confettiType,
      soundType: finalConfig.soundType,
      duration: finalConfig.duration || 3000,
      intensity: finalConfig.intensity || 'medium'
    });
  }, []);

  const stopCelebration = useCallback(() => {
    setCelebrationState(prev => ({
      ...prev,
      isActive: false,
      confettiType: null,
      soundType: null
    }));
  }, []);

  const triggerLessonCelebration = useCallback(() => {
    triggerCelebration(undefined, {
      confettiType: 'star',
      soundType: 'achievement',
      intensity: 'medium'
    });
  }, [triggerCelebration]);

  const triggerMilestoneCelebration = useCallback(() => {
    triggerCelebration(undefined, {
      confettiType: 'trophy',
      soundType: 'fanfare',
      intensity: 'high',
      duration: 5000
    });
  }, [triggerCelebration]);

  const triggerBadgeCelebration = useCallback(() => {
    triggerCelebration(undefined, {
      confettiType: 'star',
      soundType: 'chime',
      intensity: 'medium'
    });
  }, [triggerCelebration]);

  return {
    celebrationState,
    triggerCelebration,
    triggerLessonCelebration,
    triggerMilestoneCelebration,
    triggerBadgeCelebration,
    stopCelebration
  };
};