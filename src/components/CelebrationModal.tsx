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
  className?: string;
  challengeId?: number; // Add challenge ID for themed celebrations
}

// Motivational quotes by challenge category
const getMotivationalQuote = (challengeId?: number): string => {
  const quotes = {
    // Sales & Revenue (1-12)
    sales: [
      "Every 'no' brings you closer to a 'yes' - failure is just market research!",
      "The best entrepreneurs fail fast, learn faster, and pivot like pros!",
      "Your biggest failure today is tomorrow's greatest comeback story!",
      "Revenue isn't about perfection, it's about persistence and creativity!",
      "Every rejected pitch teaches you something your next customer needs to hear!"
    ],
    // Social Media (13-24)  
    social: [
      "Viral content comes from authentic failures shared with courage!",
      "Your most human moments create the strongest connections online!",
      "Every post that flops teaches you what your audience really wants!",
      "Creativity blooms when you're brave enough to look foolish!",
      "The best influencers started by influencing just one person at a time!"
    ],
    // Networking (25-36)
    networking: [
      "Every awkward conversation is practice for the one that changes everything!",
      "Your network grows strongest when you help others before helping yourself!",
      "The person who says 'no' today might say 'yes' tomorrow - stay connected!",
      "Rejection isn't personal, it's just bad timing - keep building relationships!",
      "Your next big opportunity is hiding in the conversation you're avoiding!"
    ],
    // Creativity (37-48)
    creativity: [
      "Innovation happens when you combine failure with imagination!",
      "The wildest ideas often come from the most ridiculous attempts!",
      "Every creative block is just your brain reorganizing for a breakthrough!",
      "Your weirdest solution might be exactly what the world needs!",
      "Creativity requires the courage to create badly before creating brilliantly!"
    ]
  };

  if (!challengeId) return "Every failure is a step forward in your entrepreneurial journey!";

  let category: keyof typeof quotes;
  if (challengeId <= 12) category = 'sales';
  else if (challengeId <= 24) category = 'social';
  else if (challengeId <= 36) category = 'networking';
  else category = 'creativity';

  const categoryQuotes = quotes[category];
  return categoryQuotes[Math.floor(Math.random() * categoryQuotes.length)];
};

export const CelebrationModal = ({
  isOpen,
  onClose,
  title,
  description,
  badge,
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
          
          <div className="text-center p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg border border-primary/10">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Star className="h-5 w-5 text-primary" />
              <Zap className="h-4 w-4 text-secondary" />
            </div>
            <p className="text-sm font-medium text-foreground italic">
              {getMotivationalQuote(challengeId)}
            </p>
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