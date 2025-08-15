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
  // Sales & Revenue (1-12)
  1: { confettiType: 'money', soundType: 'money', intensity: 'high' }, // Turn $20 into $200
  2: { confettiType: 'lemon', soundType: 'coin', intensity: 'medium' }, // Lemonade & Cups
  3: { confettiType: 'paperclip', soundType: 'success', intensity: 'medium' }, // Paperclip Trade
  4: { confettiType: 'candy', soundType: 'chime', intensity: 'low' }, // Starburst for Breakfast
  5: { confettiType: 'food', soundType: 'celebration', intensity: 'high' }, // Food Donation Party
  6: { confettiType: 'gift', soundType: 'coin', intensity: 'medium' }, // Used Item Sale
  7: { confettiType: 'gift', soundType: 'success', intensity: 'medium' }, // Thrift Store Flip
  8: { confettiType: 'star', soundType: 'achievement', intensity: 'high' }, // Create & Sell Product
  9: { confettiType: 'money', soundType: 'fanfare', intensity: 'medium' }, // Commission Partnership
  10: { confettiType: 'digital', soundType: 'achievement', intensity: 'high' }, // Digital Product
  11: { confettiType: 'heart', soundType: 'fanfare', intensity: 'high' }, // Cause Donation Campaign
  12: { confettiType: 'service', soundType: 'money', intensity: 'high' }, // Service for $50+

  // Social Media Marketing (13-25)
  13: { confettiType: 'social', soundType: 'chime', intensity: 'medium' }, // Daily Content
  14: { confettiType: 'viral', soundType: 'whoosh', intensity: 'high' }, // Celebrity Response
  15: { confettiType: 'viral', soundType: 'celebration', intensity: 'high' }, // Viral Challenge
  16: { confettiType: 'trophy', soundType: 'fanfare', intensity: 'medium' }, // One-Day Contest
  17: { confettiType: 'social', soundType: 'pop', intensity: 'medium' }, // Stranger Selfie
  18: { confettiType: 'viral', soundType: 'success', intensity: 'low' }, // Entrepreneurship Meme
  19: { confettiType: 'digital', soundType: 'achievement', intensity: 'medium' }, // A/B Test Content
  20: { confettiType: 'gift', soundType: 'chime', intensity: 'medium' }, // Trade Shirts
  21: { confettiType: 'viral', soundType: 'celebration', intensity: 'high' }, // 100 Likes/Comments
  22: { confettiType: 'social', soundType: 'fanfare', intensity: 'high' }, // 1000+ Followers
  23: { confettiType: 'star', soundType: 'achievement', intensity: 'medium' }, // Interview Entrepreneur
  24: { confettiType: 'digital', soundType: 'success', intensity: 'medium' }, // Tip of the Day Series
  25: { confettiType: 'digital', soundType: 'chime', intensity: 'medium' }, // A/B Test Content

  // Networking & Negotiation (26-33)
  26: { confettiType: 'social', soundType: 'fanfare', intensity: 'high' }, // Celebrity Phone Calls
  27: { confettiType: 'money', soundType: 'success', intensity: 'medium' }, // Store Discount
  28: { confettiType: 'gift', soundType: 'achievement', intensity: 'medium' }, // Borrow Unique Item
  29: { confettiType: 'star', soundType: 'pop', intensity: 'medium' }, // Collect Ridiculous Items
  30: { confettiType: 'trophy', soundType: 'fanfare', intensity: 'high' }, // Business Sponsorship
  31: { confettiType: 'social', soundType: 'celebration', intensity: 'high' }, // Influencer Partnership
  32: { confettiType: 'heart', soundType: 'achievement', intensity: 'high' }, // Find Mentor
  33: { confettiType: 'star', soundType: 'fanfare', intensity: 'medium' }, // Platform Feature Pitch

  // Creativity & Problem-Solving (34-40)
  34: { confettiType: 'trophy', soundType: 'success', intensity: 'medium' }, // 1000-piece Puzzle
  35: { confettiType: 'digital', soundType: 'whoosh', intensity: 'high' }, // AI Business Idea
  36: { confettiType: 'viral', soundType: 'achievement', intensity: 'medium' }, // Reverse-Engineer Campaign
  37: { confettiType: 'star', soundType: 'celebration', intensity: 'high' }, // Marketing Stunt
  38: { confettiType: 'gift', soundType: 'fanfare', intensity: 'high' }, // Pop-up Experience
  39: { confettiType: 'viral', soundType: 'pop', intensity: 'medium' }, // Fake Product Commercial
  40: { confettiType: 'trophy', soundType: 'achievement', intensity: 'high' }, // Mini Escape Room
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

    console.log('🎉 CELEBRATION TRIGGERED:', {
      challengeId,
      config,
      finalConfig,
      isActive: true
    });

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