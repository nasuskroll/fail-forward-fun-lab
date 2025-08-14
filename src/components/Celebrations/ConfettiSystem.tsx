import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export type ConfettiType = 
  | 'money' 
  | 'lemon' 
  | 'food' 
  | 'paperclip' 
  | 'candy' 
  | 'star' 
  | 'gift' 
  | 'service' 
  | 'digital' 
  | 'heart'
  | 'social'
  | 'viral'
  | 'trophy';

interface ConfettiSystemProps {
  isActive: boolean;
  type: ConfettiType;
  duration?: number;
  intensity?: 'low' | 'medium' | 'high';
  onComplete?: () => void;
}

const confettiEmojis: Record<ConfettiType, string[]> = {
  money: ['💵', '💰', '💸', '🪙', '💳', '💎'],
  lemon: ['🍋', '🟡', '☀️', '⭐', '🌟', '✨'],
  food: ['🌭', '🍕', '🍔', '🥨', '🧡', '❤️'],
  paperclip: ['📎', '🔗', '⚡', '🔄', '🎯', '✨'],
  candy: ['🍬', '🍭', '🟠', '🟣', '🟢', '🔴'],
  star: ['⭐', '🌟', '✨', '💫', '🎇', '🎆'],
  gift: ['🎁', '💝', '🎉', '🎊', '💖', '🌈'],
  service: ['🔧', '⚙️', '🛠️', '💪', '🎯', '✅'],
  digital: ['💻', '📱', '💡', '🚀', '⚡', '🎮'],
  heart: ['❤️', '💖', '💝', '🧡', '💛', '💚'],
  social: ['📱', '💬', '👥', '🌐', '📸', '🎥'],
  viral: ['🚀', '🔥', '💥', '⚡', '🌟', '💫'],
  trophy: ['🏆', '🥇', '👑', '🎖️', '🏅', '⭐']
};

const confettiColors: Record<ConfettiType, string[]> = {
  money: ['#22c55e', '#16a34a', '#15803d', '#fbbf24', '#f59e0b'],
  lemon: ['#fbbf24', '#f59e0b', '#eab308', '#facc15', '#fde047'],
  food: ['#f97316', '#ea580c', '#dc2626', '#ef4444', '#fbbf24'],
  paperclip: ['#6b7280', '#9ca3af', '#64748b', '#0ea5e9', '#3b82f6'],
  candy: ['#ec4899', '#f472b6', '#a855f7', '#8b5cf6', '#06b6d4'],
  star: ['#fbbf24', '#f59e0b', '#eab308', '#facc15', '#fde047'],
  gift: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'],
  service: ['#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#22c55e'],
  digital: ['#3b82f6', '#6366f1', '#8b5cf6', '#06b6d4', '#10b981'],
  heart: ['#ef4444', '#f97316', '#ec4899', '#f472b6', '#fbbf24'],
  social: ['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', '#10b981'],
  viral: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'],
  trophy: ['#fbbf24', '#f59e0b', '#eab308', '#facc15', '#fde047']
};

interface ConfettiParticle {
  id: number;
  emoji: string;
  color: string;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
}

export const ConfettiSystem: React.FC<ConfettiSystemProps> = ({
  isActive,
  type,
  duration = 3000,
  intensity = 'medium',
  onComplete
}) => {
  const [particles, setParticles] = useState<ConfettiParticle[]>([]);
  const [animationId, setAnimationId] = useState<number | null>(null);

  const particleCount = {
    low: 30,
    medium: 50,
    high: 80
  }[intensity];

  const createParticle = (id: number): ConfettiParticle => {
    const emojis = confettiEmojis[type];
    const colors = confettiColors[type];
    
    return {
      id,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      x: Math.random() * window.innerWidth,
      y: -20,
      velocityX: (Math.random() - 0.5) * 4,
      velocityY: Math.random() * 3 + 2,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      life: 0,
      maxLife: duration / 16 // 60fps
    };
  };

  const updateParticles = () => {
    setParticles(prevParticles => {
      return prevParticles
        .map(particle => ({
          ...particle,
          x: particle.x + particle.velocityX,
          y: particle.y + particle.velocityY,
          rotation: particle.rotation + particle.rotationSpeed,
          velocityY: particle.velocityY + 0.1, // gravity
          life: particle.life + 1
        }))
        .filter(particle => 
          particle.life < particle.maxLife && 
          particle.y < window.innerHeight + 50 &&
          particle.x > -50 && 
          particle.x < window.innerWidth + 50
        );
    });
  };

  useEffect(() => {
    if (isActive) {
      // Create initial burst of particles
      const initialParticles = Array.from({ length: particleCount }, (_, i) => createParticle(i));
      setParticles(initialParticles);

      // Start animation loop
      const animate = () => {
        updateParticles();
        const id = requestAnimationFrame(animate);
        setAnimationId(id);
      };
      
      const id = requestAnimationFrame(animate);
      setAnimationId(id);

      // Clean up after duration
      const timer = setTimeout(() => {
        setParticles([]);
        if (animationId) cancelAnimationFrame(animationId);
        onComplete?.();
      }, duration);

      return () => {
        clearTimeout(timer);
        if (id) cancelAnimationFrame(id);
      };
    }
  }, [isActive, type, duration, intensity]);

  useEffect(() => {
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [animationId]);

  if (!isActive || particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute text-2xl font-bold animate-pulse"
          style={{
            left: `${particle.x}px`,
            top: `${particle.y}px`,
            transform: `rotate(${particle.rotation}deg)`,
            color: particle.color,
            opacity: Math.max(0, 1 - (particle.life / particle.maxLife)),
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}
        >
          {particle.emoji}
        </div>
      ))}
    </div>
  );
};