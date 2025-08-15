import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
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

interface CelebrationContextType {
  celebrationState: CelebrationState;
  triggerCelebration: (challengeId?: number, customConfig?: Partial<CelebrationConfig>) => void;
  stopCelebration: () => void;
}

// Map challenge IDs to celebration themes
const challengeCelebrations: Record<number, CelebrationConfig> = {
  // Sales & Revenue (1-12)
  1: { confettiType: 'money', soundType: 'money', intensity: 'high' },
  2: { confettiType: 'lemon', soundType: 'coin', intensity: 'medium' },
  3: { confettiType: 'paperclip', soundType: 'success', intensity: 'medium' },
  4: { confettiType: 'candy', soundType: 'chime', intensity: 'low' },
  5: { confettiType: 'food', soundType: 'celebration', intensity: 'high' },
  6: { confettiType: 'gift', soundType: 'coin', intensity: 'medium' },
  7: { confettiType: 'gift', soundType: 'success', intensity: 'medium' },
  8: { confettiType: 'star', soundType: 'achievement', intensity: 'high' },
  9: { confettiType: 'money', soundType: 'fanfare', intensity: 'medium' },
  10: { confettiType: 'digital', soundType: 'achievement', intensity: 'high' },
  11: { confettiType: 'heart', soundType: 'fanfare', intensity: 'high' },
  12: { confettiType: 'service', soundType: 'money', intensity: 'high' },

  // Social Media Marketing (13-25)
  13: { confettiType: 'social', soundType: 'chime', intensity: 'medium' },
  14: { confettiType: 'viral', soundType: 'whoosh', intensity: 'high' },
  15: { confettiType: 'viral', soundType: 'celebration', intensity: 'high' },
  16: { confettiType: 'trophy', soundType: 'fanfare', intensity: 'medium' },
  17: { confettiType: 'social', soundType: 'pop', intensity: 'medium' },
  18: { confettiType: 'viral', soundType: 'success', intensity: 'low' },
  19: { confettiType: 'digital', soundType: 'achievement', intensity: 'medium' },
  20: { confettiType: 'gift', soundType: 'chime', intensity: 'medium' },
  21: { confettiType: 'viral', soundType: 'celebration', intensity: 'high' },
  22: { confettiType: 'social', soundType: 'fanfare', intensity: 'high' },
  23: { confettiType: 'star', soundType: 'achievement', intensity: 'medium' },
  24: { confettiType: 'digital', soundType: 'success', intensity: 'medium' },
  25: { confettiType: 'digital', soundType: 'chime', intensity: 'medium' },

  // Networking & Negotiation (26-33)
  26: { confettiType: 'social', soundType: 'fanfare', intensity: 'high' },
  27: { confettiType: 'money', soundType: 'success', intensity: 'medium' },
  28: { confettiType: 'gift', soundType: 'achievement', intensity: 'medium' },
  29: { confettiType: 'star', soundType: 'pop', intensity: 'medium' },
  30: { confettiType: 'trophy', soundType: 'fanfare', intensity: 'high' },
  31: { confettiType: 'social', soundType: 'celebration', intensity: 'high' },
  32: { confettiType: 'heart', soundType: 'achievement', intensity: 'high' },
  33: { confettiType: 'star', soundType: 'fanfare', intensity: 'medium' },

  // Creativity & Problem-Solving (34-40)
  34: { confettiType: 'trophy', soundType: 'success', intensity: 'medium' },
  35: { confettiType: 'digital', soundType: 'whoosh', intensity: 'high' },
  36: { confettiType: 'viral', soundType: 'achievement', intensity: 'medium' },
  37: { confettiType: 'star', soundType: 'celebration', intensity: 'high' },
  38: { confettiType: 'gift', soundType: 'fanfare', intensity: 'high' },
  39: { confettiType: 'viral', soundType: 'pop', intensity: 'medium' },
  40: { confettiType: 'trophy', soundType: 'achievement', intensity: 'high' },
};

const CelebrationContext = createContext<CelebrationContextType | null>(null);

export const CelebrationProvider = ({ children }: { children: ReactNode }) => {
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

    console.log('🎉 GLOBAL CELEBRATION TRIGGERED:', {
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
    console.log('🎉 STOPPING CELEBRATION');
    setCelebrationState(prev => ({
      ...prev,
      isActive: false,
      confettiType: null,
      soundType: null
    }));
  }, []);

  return (
    <CelebrationContext.Provider value={{
      celebrationState,
      triggerCelebration,
      stopCelebration
    }}>
      {children}
    </CelebrationContext.Provider>
  );
};

export const useGlobalCelebration = () => {
  const context = useContext(CelebrationContext);
  if (!context) {
    throw new Error('useGlobalCelebration must be used within a CelebrationProvider');
  }
  return context;
};