import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Star, Zap, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { ConfettiSystem } from "@/components/Celebrations/ConfettiSystem";
import { SoundEffects } from "@/components/Celebrations/SoundEffects";
import { useCelebration } from "@/hooks/useCelebration";

interface CelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  badge?: {
    name: string;
    icon: React.ReactNode;
    color: string;
  };
  xpEarned?: number;
  className?: string;
  challengeId?: number; // Add challenge ID for themed celebrations
}

export const CelebrationModal = ({
  isOpen,
  onClose,
  title,
  description,
  badge,
  xpEarned,
  className,
  challengeId
}: CelebrationModalProps) => {
  const { celebrationState, triggerCelebration, stopCelebration } = useCelebration();

  // Trigger celebration when modal opens
  React.useEffect(() => {
    if (isOpen && challengeId) {
      triggerCelebration(challengeId);
    }
    return () => {
      if (!isOpen) {
        stopCelebration();
      }
    };
  }, [isOpen, challengeId, triggerCelebration, stopCelebration]);

  if (!isOpen) return null;

  return (
    <>
      {/* Confetti and Sound Effects */}
      <ConfettiSystem
        isActive={celebrationState.isActive}
        type={celebrationState.confettiType || 'star'}
        duration={celebrationState.duration}
        intensity={celebrationState.intensity}
        onComplete={stopCelebration}
      />
      <SoundEffects
        soundType={celebrationState.soundType}
        volume={0.4}
      />
      
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className={cn("max-w-md w-full animate-in zoom-in-95", className)}>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="celebrate-bounce">
              <div className="p-4 rounded-full bg-gradient-to-r from-warning to-success shadow-lg">
                <Trophy className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
          
          <CardTitle className="text-2xl font-heading text-celebration">
            🎉 Congratulations!
          </CardTitle>
          <CardDescription className="text-lg">
            You've completed a challenge
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">{title}</h3>
            <p className="text-muted-foreground">{description}</p>
          </div>
          
          {badge && (
            <div className="flex items-center justify-center gap-3 p-4 bg-muted/50 rounded-lg">
              <div className={cn("p-3 rounded-full", badge.color)}>
                {badge.icon}
              </div>
              <div>
                <p className="font-medium">New Badge Earned!</p>
                <p className="text-sm text-muted-foreground">{badge.name}</p>
              </div>
            </div>
          )}
          
          {xpEarned && (
            <div className="flex items-center justify-center gap-2 p-3 bg-primary/10 rounded-lg">
              <Star className="h-5 w-5 text-primary" />
              <span className="font-medium text-primary">+{xpEarned} XP</span>
            </div>
          )}
          
          <div className="text-center text-sm text-muted-foreground">
            <p>Remember: Every failure is a step forward!</p>
          </div>
          
          <Button 
            onClick={onClose}
            variant="celebration"
            className="w-full"
          >
            Continue Your Journey
          </Button>
        </CardContent>
        </Card>
      </div>
    </>
  );
};