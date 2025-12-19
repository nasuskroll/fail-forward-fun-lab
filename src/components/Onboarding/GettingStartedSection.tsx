import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { BookOpen, Target, Trophy, ChevronDown, ChevronUp, HelpCircle, Lightbulb } from 'lucide-react';

const STORAGE_KEY = 'fail-forward-getting-started-collapsed';

export function GettingStartedSection() {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      setIsOpen(stored === 'false');
    }
  }, []);

  const handleToggle = (open: boolean) => {
    setIsOpen(open);
    localStorage.setItem(STORAGE_KEY, (!open).toString());
  };

  return (
    <Card className="mb-6 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <Collapsible open={isOpen} onOpenChange={handleToggle}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-center relative">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Getting Started with Fail Forward™</CardTitle>
            </div>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="absolute right-0">
                {isOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
          </div>
        </CardHeader>
        
        <CollapsibleContent>
          <CardContent className="pt-2 space-y-4">
            {/* Course Overview */}
            <p className="text-muted-foreground text-sm">
              Welcome! This course teaches you to embrace failure as a learning tool. 
              Complete lessons, take on challenges, and build your entrepreneurial portfolio.
            </p>

            {/* 3-Step Process */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border">
                <div className="p-2 rounded-full bg-primary/10 shrink-0">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">1. Learn</p>
                  <p className="text-xs text-muted-foreground">Complete 4 lessons</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border">
                <div className="p-2 rounded-full bg-orange-500/10 shrink-0">
                  <Target className="h-4 w-4 text-orange-500" />
                </div>
                <div>
                  <p className="font-medium text-sm">2. Apply</p>
                  <p className="text-xs text-muted-foreground">Complete 20 challenges</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 rounded-lg bg-background border">
                <div className="p-2 rounded-full bg-green-500/10 shrink-0">
                  <Trophy className="h-4 w-4 text-green-500" />
                </div>
                <div>
                  <p className="font-medium text-sm">3. Showcase</p>
                  <p className="text-xs text-muted-foreground">Build your portfolio</p>
                </div>
              </div>
            </div>

            {/* Quick Tip */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">Tip:</strong> Start with the lessons to learn key concepts, 
                then apply what you've learned through challenges. Each completed activity gets added to your portfolio!
              </p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
