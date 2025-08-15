import { useEffect, useRef } from 'react';

export type SoundType = 
  | 'money' 
  | 'success' 
  | 'celebration' 
  | 'achievement' 
  | 'coin' 
  | 'chime' 
  | 'fanfare'
  | 'pop'
  | 'whoosh';

// Web Audio API sound generation
class SoundGenerator {
  private audioContext: AudioContext | null = null;

  constructor() {
    // Create audio context when first needed
    this.initAudioContext();
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Web Audio API not supported');
    }
  }

  private async resumeContext() {
    if (this.audioContext?.state === 'suspended') {
      try {
        await this.audioContext.resume();
        console.log('Audio context resumed successfully');
      } catch (error) {
        console.warn('Failed to resume audio context:', error);
      }
    }
  }

  async playSound(type: SoundType, volume: number = 0.3) {
    if (!this.audioContext) {
      console.warn('Audio context not available');
      return;
    }
    
    console.log(`🔊 Playing ${type} sound at volume ${volume}`);
    await this.resumeContext();

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // Sound configurations
    const soundConfigs = {
      money: () => this.playMoneySound(oscillator, gainNode, volume),
      success: () => this.playSuccessSound(oscillator, gainNode, volume),
      celebration: () => this.playCelebrationSound(oscillator, gainNode, volume),
      achievement: () => this.playAchievementSound(oscillator, gainNode, volume),
      coin: () => this.playCoinSound(oscillator, gainNode, volume),
      chime: () => this.playChimeSound(oscillator, gainNode, volume),
      fanfare: () => this.playFanfareSound(oscillator, gainNode, volume),
      pop: () => this.playPopSound(oscillator, gainNode, volume),
      whoosh: () => this.playWhooshSound(oscillator, gainNode, volume)
    };

    // Start the oscillator first
    oscillator.start();
    // Configure the sound
    soundConfigs[type]();
  }

  private playMoneySound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Cash register style sound
    oscillator.frequency.setValueAtTime(800, this.audioContext!.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext!.currentTime + 0.1);
    oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext!.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.3);
    
    oscillator.stop(this.audioContext!.currentTime + 0.3);
  }

  private playSuccessSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Uplifting ascending tone
    oscillator.frequency.setValueAtTime(220, this.audioContext!.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(440, this.audioContext!.currentTime + 0.1);
    oscillator.frequency.exponentialRampToValueAtTime(660, this.audioContext!.currentTime + 0.2);
    
    gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.4);
    
    oscillator.stop(this.audioContext!.currentTime + 0.4);
  }

  private playCelebrationSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Party horn style
    oscillator.frequency.setValueAtTime(150, this.audioContext!.currentTime);
    oscillator.frequency.linearRampToValueAtTime(300, this.audioContext!.currentTime + 0.05);
    oscillator.frequency.linearRampToValueAtTime(450, this.audioContext!.currentTime + 0.1);
    oscillator.frequency.linearRampToValueAtTime(600, this.audioContext!.currentTime + 0.15);
    
    gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.5);
    
    oscillator.stop(this.audioContext!.currentTime + 0.5);
  }

  private playAchievementSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Achievement unlock sound
    oscillator.frequency.setValueAtTime(523, this.audioContext!.currentTime); // C5
    oscillator.frequency.setValueAtTime(659, this.audioContext!.currentTime + 0.1); // E5
    oscillator.frequency.setValueAtTime(784, this.audioContext!.currentTime + 0.2); // G5
    
    gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.6);
    
    oscillator.stop(this.audioContext!.currentTime + 0.6);
  }

  private playCoinSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Classic coin pickup
    oscillator.frequency.setValueAtTime(988, this.audioContext!.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1319, this.audioContext!.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.2);
    
    oscillator.stop(this.audioContext!.currentTime + 0.2);
  }

  private playChimeSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Gentle notification chime
    oscillator.frequency.setValueAtTime(800, this.audioContext!.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext!.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(volume * 0.7, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.8);
    
    oscillator.stop(this.audioContext!.currentTime + 0.8);
  }

  private playFanfareSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Victory fanfare
    const notes = [523, 659, 784, 1047]; // C, E, G, C octave
    notes.forEach((note, index) => {
      oscillator.frequency.setValueAtTime(note, this.audioContext!.currentTime + (index * 0.15));
    });
    
    gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.8);
    
    oscillator.stop(this.audioContext!.currentTime + 0.8);
  }

  private playPopSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Quick pop sound
    oscillator.frequency.setValueAtTime(1000, this.audioContext!.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext!.currentTime + 0.05);
    
    gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.1);
    
    oscillator.stop(this.audioContext!.currentTime + 0.1);
  }

  private playWhooshSound(oscillator: OscillatorNode, gainNode: GainNode, volume: number) {
    // Sweeping whoosh
    oscillator.frequency.setValueAtTime(100, this.audioContext!.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext!.currentTime + 0.3);
    
    gainNode.gain.setValueAtTime(volume * 0.5, this.audioContext!.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.4);
    
    oscillator.stop(this.audioContext!.currentTime + 0.4);
  }
}

interface SoundEffectsProps {
  soundType: SoundType | null;
  volume?: number;
  onSoundComplete?: () => void;
}

export const SoundEffects: React.FC<SoundEffectsProps> = ({
  soundType,
  volume = 0.3,
  onSoundComplete
}) => {
  const soundGeneratorRef = useRef<SoundGenerator | null>(null);

  useEffect(() => {
    if (!soundGeneratorRef.current) {
      soundGeneratorRef.current = new SoundGenerator();
    }
  }, []);

  useEffect(() => {
    if (soundType && soundGeneratorRef.current) {
      console.log(`🎵 Attempting to play sound: ${soundType}`);
      
      // Add user interaction handler to enable audio context
      const enableAudio = async () => {
        try {
          await soundGeneratorRef.current?.playSound(soundType, volume);
        } catch (error) {
          console.error('Audio playback failed:', error);
        }
      };

      // Try to play immediately, or on next user interaction
      enableAudio();
      
      // Call completion callback after a short delay
      const timer = setTimeout(() => {
        onSoundComplete?.();
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [soundType, volume, onSoundComplete]);

  return null; // This component doesn't render anything visual
};