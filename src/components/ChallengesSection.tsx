
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
  Trophy,
  Lightbulb,
  DollarSign,
  Rocket
} from "lucide-react";

const challenges = [
  {
    id: 1,
    title: "The $10 Challenge",
    description: "Turn $10 into $50 in one week using creative strategies",
    icon: DollarSign,
    duration: "1 week",
    difficulty: "Beginner",
    color: "success",
    requiredLessons: [1, 2],
    skills: ["ROI Thinking", "Creative Problem-Solving", "Sales Fundamentals"]
  },
  {
    id: 2,
    title: "Viral Content Creator",
    description: "Create content that gets 1000+ views/shares using psychology principles",
    icon: Zap,
    duration: "3 days",
    difficulty: "Intermediate",
    color: "primary",
    requiredLessons: [2, 4],
    skills: ["Social Media Strategy", "Emotional Triggers", "Creative Content"]
  },
  {
    id: 3,
    title: "Network Expansion",
    description: "Make 5 meaningful professional connections in your target industry",
    icon: Users,
    duration: "2 weeks",
    difficulty: "Intermediate",  
    color: "secondary",
    requiredLessons: [3],
    skills: ["Networking", "Communication", "Relationship Building"]
  },
  {
    id: 4,
    title: "Innovation Under Constraints",
    description: "Solve a real problem using only free resources and tools",
    icon: Lightbulb,
    duration: "1 week",
    difficulty: "Advanced",
    color: "warning",
    requiredLessons: [4, 1],
    skills: ["Creative Constraints", "Resource Efficiency", "Innovation"]
  },
  {
    id: 5,
    title: "The MVP Launch",
    description: "Build and launch a minimum viable product in 30 days",
    icon: Rocket,
    duration: "30 days",
    difficulty: "Advanced",
    color: "primary",
    requiredLessons: [1, 2, 3, 4],
    skills: ["Product Development", "Marketing", "Sales", "Problem-Solving"]
  }
];

export const ChallengesSection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { completedLessons, loading } = useLessonProgress();
  
  const unlockedChallenges = challenges.filter(challenge => 
    challenge.requiredLessons.every(lessonId => completedLessons.includes(lessonId))
  );
  
  const totalChallenges = challenges.length;
  const unlockedCount = unlockedChallenges.length;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner": return "bg-success/10 text-success border-success/20";
      case "Intermediate": return "bg-warning/10 text-warning border-warning/20";
      case "Advanced": return "bg-destructive/10 text-destructive border-destructive/20";
      default: return "bg-muted/10 text-muted-foreground border-muted/20";
    }
  };

  const isLocked = (challenge: any) => {
    return !challenge.requiredLessons.every((lessonId: number) => completedLessons.includes(lessonId));
  };

  const getRequiredLessonNames = (requiredLessons: number[]) => {
    const lessonNames = {
      1: "Sales & ROI",
      2: "Social Media",
      3: "Networking",
      4: "Creativity"
    };
    return requiredLessons.map(id => lessonNames[id as keyof typeof lessonNames]).join(", ");
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-2xl font-heading font-bold mb-2">Unlock Challenges</h3>
        <p className="text-muted-foreground mb-6">
          Sign in to access entrepreneurial challenges and track your progress.
        </p>
        <Button onClick={() => navigate('/auth')} size="lg">
          Sign In to Start Challenges
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Trophy className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-heading font-bold">Entrepreneurial Challenges</h2>
        </div>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Put your knowledge into action with real-world challenges. Each challenge unlocks as you complete the required mini-lessons.
        </p>
        
        {/* Progress Overview */}
        <div className="bg-card rounded-lg p-6 border border-border/50 max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Challenges Unlocked</h3>
            <span className="text-sm text-muted-foreground">{unlockedCount}/{totalChallenges}</span>
          </div>
          <Progress value={(unlockedCount / totalChallenges) * 100} className="h-3 mb-2" />
          <p className="text-sm text-muted-foreground">
            {unlockedCount === totalChallenges 
              ? "🎉 All challenges unlocked!" 
              : `Complete more lessons to unlock ${totalChallenges - unlockedCount} more challenges`}
          </p>
        </div>
      </div>

      {/* Challenge Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challenges.map((challenge) => {
          const IconComponent = challenge.icon;
          const locked = isLocked(challenge);
          
          return (
            <Card 
              key={challenge.id} 
              className={`relative overflow-hidden hover-lift transition-all duration-300 ${
                locked 
                  ? 'border-border/30 bg-muted/20' 
                  : 'border-border/50 hover:border-primary/50 cursor-pointer'
              }`}
            >
              {locked && (
                <div className="absolute top-4 right-4">
                  <div className="p-1 rounded-full bg-muted">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              )}

              <CardHeader className="pb-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full ${
                    locked 
                      ? 'bg-muted/50' 
                      : `bg-${challenge.color}/20`
                  }`}>
                    <IconComponent className={`h-6 w-6 ${
                      locked 
                        ? 'text-muted-foreground' 
                        : `text-${challenge.color}`
                    }`} />
                  </div>
                  <div className="flex-1">
                    <CardTitle className={`text-lg ${locked ? 'text-muted-foreground' : ''}`}>
                      {challenge.title}
                    </CardTitle>
                    <CardDescription className="text-sm mt-1">
                      {challenge.description}
                    </CardDescription>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{challenge.duration}</span>
                      </div>
                      <Badge className={getDifficultyColor(challenge.difficulty)}>
                        {challenge.difficulty}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-4">
                  {/* Skills */}
                  <div className="flex flex-wrap gap-2">
                    {challenge.skills.map((skill, index) => (
                      <Badge 
                        key={index} 
                        variant="outline" 
                        className={locked ? "opacity-50" : ""}
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  {/* Required Lessons */}
                  {locked && (
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        Required Lessons:
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {getRequiredLessonNames(challenge.requiredLessons)}
                      </p>
                    </div>
                  )}

                  {/* Action Button */}
                  <Button 
                    className="w-full" 
                    variant={locked ? "outline" : "default"}
                    disabled={locked}
                    size="sm"
                  >
                    {locked ? (
                      <>
                        <Lock className="h-4 w-4 mr-2" />
                        Complete Required Lessons
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Start Challenge
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Encouragement Section */}
      <div className="text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-8 border border-primary/20">
        <Trophy className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-heading font-bold mb-4">
          {unlockedCount === 0 
            ? "🎯 Complete Mini-Lessons to Unlock Challenges!" 
            : unlockedCount === totalChallenges
              ? "🚀 All Challenges Unlocked - Time to Build!"
              : "🔥 Keep Learning to Unlock More Challenges!"}
        </h3>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          {unlockedCount === 0 
            ? "Each challenge builds on the concepts from our mini-lessons. Complete the lessons first to unlock hands-on entrepreneurial experiments."
            : unlockedCount === totalChallenges
              ? "You've unlocked all challenges! Pick one that excites you and start building your entrepreneurial skills through real-world practice."
              : `You have ${unlockedCount} challenges available. Complete more mini-lessons to unlock the remaining ${totalChallenges - unlockedCount} challenges.`}
        </p>
        {unlockedCount === 0 && (
          <Button 
            size="lg" 
            className="hover-lift"
            onClick={() => navigate('/')}
          >
            View Mini-Lessons
          </Button>
        )}
      </div>
    </div>
  );
};
