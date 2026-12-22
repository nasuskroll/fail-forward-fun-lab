import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Clock, Target, BookOpen } from "lucide-react";
import { useStudentDemo } from "@/contexts/StudentDemoContext";

interface LessonLayoutProps {
  title: string;
  subtitle: string;
  duration: string;
  progress: number;
  currentSection: number;
  totalSections: number;
  children: ReactNode;
  icon: React.ComponentType<{ className?: string }>;
}

export const LessonLayout = ({
  title,
  subtitle,
  duration,
  progress,
  currentSection,
  totalSections,
  children,
  icon: IconComponent
}: LessonLayoutProps) => {
  const navigate = useNavigate();
  const isDemo = useStudentDemo();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate(isDemo ? "/demo?tab=lessons" : "/?tab=lessons")}
                className="hover:bg-muted"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Lessons
              </Button>
              
              <div className="hidden sm:flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <IconComponent className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="font-heading font-semibold text-lg">{title}</h1>
                  <p className="text-sm text-muted-foreground">{subtitle}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {duration}
              </div>
              <div className="text-sm text-muted-foreground">
                {currentSection}/{totalSections}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {Math.round(progress)}% Complete
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {children}
      </div>
    </div>
  );
};