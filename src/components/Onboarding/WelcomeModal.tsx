import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { BookOpen, Target, Trophy, Rocket, ChevronRight, ChevronLeft } from 'lucide-react';

interface WelcomeModalProps {
  open: boolean;
  onComplete: () => void;
}

const steps = [
  {
    title: "Welcome to Fail Forward™!",
    subtitle: "Where failure is your greatest teacher",
    content: (
      <div className="space-y-4 text-center">
        <div className="text-6xl mb-4">🚀</div>
        <p className="text-muted-foreground">
          In this course, failure isn't just okay—<strong>it's required</strong>.
        </p>
        <p className="text-muted-foreground">
          You'll learn to take risks, embrace mistakes, and turn setbacks into stepping stones for success.
        </p>
      </div>
    ),
  },
  {
    title: "How It Works",
    subtitle: "Your path to entrepreneurial thinking",
    content: (
      <div className="space-y-6">
        <div className="flex items-start gap-4 p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="p-2 rounded-full bg-primary/10">
            <BookOpen className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h4 className="font-semibold">1. Learn</h4>
            <p className="text-sm text-muted-foreground">
              Complete 4 mini-lessons on sales, marketing, networking, and creativity
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-4 p-4 rounded-lg bg-orange-500/5 border border-orange-500/20">
          <div className="p-2 rounded-full bg-orange-500/10">
            <Target className="h-6 w-6 text-orange-500" />
          </div>
          <div>
            <h4 className="font-semibold">2. Apply</h4>
            <p className="text-sm text-muted-foreground">
              Take on 20 real-world challenges that push you outside your comfort zone
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-4 p-4 rounded-lg bg-green-500/5 border border-green-500/20">
          <div className="p-2 rounded-full bg-green-500/10">
            <Trophy className="h-6 w-6 text-green-500" />
          </div>
          <div>
            <h4 className="font-semibold">3. Showcase</h4>
            <p className="text-sm text-muted-foreground">
              Build a portfolio of your accomplishments and share with teachers
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Ready to Start?",
    subtitle: "Your entrepreneurial journey begins now",
    content: (
      <div className="space-y-4 text-center">
        <div className="text-6xl mb-4">🎯</div>
        <p className="text-muted-foreground">
          By the end of this course, you'll have <strong>real experience</strong> in:
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="p-3 rounded-lg bg-muted">💼 Sales & Persuasion</div>
          <div className="p-3 rounded-lg bg-muted">📱 Social Media Marketing</div>
          <div className="p-3 rounded-lg bg-muted">🤝 Professional Networking</div>
          <div className="p-3 rounded-lg bg-muted">💡 Creative Problem Solving</div>
        </div>
        <p className="text-muted-foreground pt-2">
          Remember: Every successful entrepreneur has failed more times than you can count. 
          <strong> Let's start failing forward!</strong>
        </p>
      </div>
    ),
  },
];

export function WelcomeModal({ open, onComplete }: WelcomeModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;
  const step = steps[currentStep];

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-lg" onPointerDownOutside={(e) => e.preventDefault()}>
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold">{step.title}</h2>
            <p className="text-muted-foreground">{step.subtitle}</p>
          </div>

          {/* Content */}
          <div className="min-h-[280px] flex items-center justify-center">
            {step.content}
          </div>

          {/* Progress dots */}
          <div className="flex justify-center gap-2">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 w-2 rounded-full transition-colors ${
                  index === currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="ghost"
              onClick={handlePrevious}
              disabled={isFirstStep}
              className={isFirstStep ? 'invisible' : ''}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            
            <Button onClick={handleNext}>
              {isLastStep ? (
                <>
                  Let's Go!
                  <Rocket className="h-4 w-4 ml-1" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
