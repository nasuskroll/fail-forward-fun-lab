
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { InteractiveBadge } from "./InteractiveBadge";
import { useAuth } from "@/contexts/AuthContext";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { 
  Target, 
  Zap, 
  Users, 
  Heart, 
  Play, 
  CheckCircle, 
  Lock,
  Clock,
  BookOpen,
  LogIn
} from "lucide-react";

const miniLessons = [
  {
    id: 1,
    title: "Sales & ROI Fundamentals",
    description: "Learn the basics of selling and measuring returns on investment",
    icon: Target,
    duration: "15 min",
    color: "primary",
    topics: ["ROI Thinking", "Small Profits Add Up", "Selling is Helping", "Speed Matters"]
  },
  {
    id: 2,
    title: "Social Media Marketing",
    description: "Master digital marketing strategies and viral content creation",
    icon: Zap,
    duration: "20 min",
    color: "secondary",
    topics: ["Emotional Triggers", "Social Currency", "Practical Value", "Timing & Context"]
  },
  {
    id: 3,
    title: "Networking & Negotiation",
    description: "Build connections and negotiate effectively in any situation",
    icon: Users,
    duration: "18 min",
    color: "success",
    topics: ["People Want to Help", "Fear is Normal", "Specific Requests Work", "No Means Not Now"]
  },
  {
    id: 4,
    title: "Creativity & Problem-Solving",
    description: "Think outside the box and solve problems innovatively",
    icon: Heart,
    duration: "12 min",
    color: "warning",
    topics: ["Paradox of Choice", "Forced Innovation", "Resource Efficiency", "Creative Momentum"]
  }
];

interface MiniLessonsSectionProps {
  onViewChallenges?: () => void;
}

export const MiniLessonsSection = ({ onViewChallenges }: MiniLessonsSectionProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { completedLessons, loading, isLessonComplete } = useLessonProgress();
  
  const completedCount = completedLessons.length;
  const progressPercentage = (completedCount / miniLessons.length) * 100;

  const getLessonPath = (lessonId: number) => {
    switch (lessonId) {
      case 1: return "/lessons/sales-roi";
      case 2: return "/lessons/social-media";
      case 3: return "/lessons/networking";
      case 4: return "/lessons/creativity";
      default: return "/";
    }
  };

  const handleLessonClick = (lessonId: number) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    navigate(getLessonPath(lessonId));
  };

  // Show auth prompt if user not logged in
  if (!user) {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="h-8 w-8 text-primary" />
            <h2 className="text-3xl font-heading font-bold">Mini-Lessons</h2>
          </div>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Complete these foundation lessons before diving into challenges. Sign in to track your progress and save your reflections.
          </p>
          
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center justify-center gap-2">
                <LogIn className="h-5 w-5" />
                Sign In Required
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground mb-4">
                Please sign in to access lessons and track your learning progress.
              </p>
              <Button onClick={() => navigate('/auth')} size="lg">
                Sign In / Sign Up
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <BookOpen className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-heading font-bold">Mini-Lessons</h2>
        </div>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Complete these foundation lessons before diving into challenges. Each lesson provides essential knowledge for your entrepreneurial journey.
        </p>
        
        {/* Progress Overview */}
        <div className="bg-card rounded-lg p-6 border border-border/50 max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Your Progress</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{completedCount}/{miniLessons.length} Complete</span>
              {completedCount === miniLessons.length && (
                <div className="p-1 rounded-full bg-primary">
                  <CheckCircle className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
            </div>
          </div>
          <Progress value={progressPercentage} className="h-3 mb-2" />
          <p className="text-sm text-muted-foreground">
            {completedCount === miniLessons.length 
              ? "🎉 All lessons complete! Ready for challenges!" 
              : `${miniLessons.length - completedCount} lessons remaining`}
          </p>
        </div>
      </div>

      {/* Lesson Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {miniLessons.map((lesson) => {
          const IconComponent = lesson.icon;
          const isCompleted = isLessonComplete(lesson.id);
          const isLocked = lesson.id > 1 && !isLessonComplete(lesson.id - 1);
          
          return (
            <Card 
              key={lesson.id} 
              className={`relative overflow-hidden hover-lift cursor-pointer transition-all duration-300 ${
                isCompleted 
                  ? 'border-success/50 bg-success/5' 
                  : isLocked 
                    ? 'border-border/30 bg-muted/20' 
                    : 'border-border/50 hover:border-primary/50'
              }`}
              onClick={() => !isLocked && handleLessonClick(lesson.id)}
            >
              {isCompleted && (
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <div className="celebrate-pulse">
                    <div className="w-3 h-3 rounded-full bg-success animate-pulse" />
                  </div>
                  <div className="p-1 rounded-full bg-success">
                    <CheckCircle className="h-4 w-4 text-success-foreground" />
                  </div>
                </div>
              )}
              
              {isLocked && (
                <div className="absolute top-4 right-4">
                  <div className="p-1 rounded-full bg-muted">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              )}

              <CardHeader className="pb-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full ${
                    isCompleted 
                      ? 'bg-success/20' 
                      : isLocked 
                        ? 'bg-muted/50' 
                        : `bg-${lesson.color}/20`
                  }`}>
                    <IconComponent className={`h-6 w-6 ${
                      isCompleted 
                        ? 'text-success' 
                        : isLocked 
                          ? 'text-muted-foreground' 
                          : `text-${lesson.color}`
                    }`} />
                  </div>
                  <div className="flex-1">
                    <CardTitle className={`text-lg ${isLocked ? 'text-muted-foreground' : ''}`}>
                      {lesson.title}
                    </CardTitle>
                    <CardDescription className="text-sm mt-1">
                      {lesson.description}
                    </CardDescription>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{lesson.duration}</span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-4">
                  {/* Topics */}
                  <div className="flex flex-wrap gap-2">
                    {lesson.topics.map((topic, index) => (
                      <InteractiveBadge
                        key={index}
                        topic={topic}
                        lessonId={lesson.id}
                        completed={isCompleted}
                        isLocked={isLocked}
                      />
                    ))}
                  </div>

                  {/* Action Button */}
                  <Button 
                    className="w-full" 
                    variant={isCompleted ? "outline" : "default"}
                    disabled={isLocked}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isLocked) handleLessonClick(lesson.id);
                    }}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Review Lesson
                      </>
                    ) : isLocked ? (
                      <>
                        <Lock className="h-4 w-4 mr-2" />
                        Complete Previous Lesson
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Start Lesson
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Next Steps */}
      <div className="text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-8 border border-primary/20">
        <h3 className="text-xl font-heading font-bold mb-4">
          {completedCount === miniLessons.length 
            ? "🚀 Ready for Challenges!" 
            : "🎯 Keep Learning!"}
        </h3>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          {completedCount === miniLessons.length 
            ? "You've mastered the fundamentals! Now dive into real-world challenges to apply your knowledge."
            : "Complete all mini-lessons to unlock the full challenge library and start your entrepreneurial experiments."}
        </p>
        {completedCount === miniLessons.length && (
          <Button 
            size="lg" 
            className="hover-lift" 
            onClick={() => {
              if (onViewChallenges) {
                onViewChallenges();
              } else {
                // Fallback: use URL parameters to switch tabs
                const url = new URL(window.location.href);
                url.searchParams.set('tab', 'challenges');
                window.history.pushState({}, '', url.toString());
                window.dispatchEvent(new PopStateEvent('popstate'));
              }
            }}
          >
            View All Challenges
          </Button>
        )}
      </div>
    </div>
  );
};
