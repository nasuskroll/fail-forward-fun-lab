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
  Rocket,
  Handshake,
  TrendingUp,
  Megaphone,
  BookOpen,
  Crown,
  Cog
} from "lucide-react";

const challengeCategories = {
  sales: {
    title: "Sales & Revenue",
    description: "Master the art of selling and generating revenue",
    icon: DollarSign,
    color: "success",
    required: 2,
    challenges: [
      {
        id: 1,
        title: "The $10 Challenge",
        description: "Turn $10 into $50 in one week using creative strategies",
        icon: DollarSign,
        duration: "1 week",
        difficulty: "Beginner",
        color: "success",
        requiredLessons: [1],
        skills: ["ROI Thinking", "Creative Problem-Solving", "Sales Fundamentals"]
      },
      {
        id: 2,
        title: "Service Sales Sprint",
        description: "Sell a service to 3 customers in 5 days without spending money",
        icon: Handshake,
        duration: "5 days",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1, 3],
        skills: ["Sales Process", "Value Communication", "Customer Acquisition"]
      },
      {
        id: 3,
        title: "Revenue Optimization",
        description: "Increase an existing business's profit margin by 20%",
        icon: TrendingUp,
        duration: "2 weeks",
        difficulty: "Advanced",
        color: "success",
        requiredLessons: [1, 2],
        skills: ["Financial Analysis", "Pricing Strategy", "Process Optimization"]
      }
    ]
  },
  marketing: {
    title: "Marketing & Content",
    description: "Create compelling content and marketing campaigns",
    icon: Megaphone,
    color: "primary",
    required: 2,
    challenges: [
      {
        id: 4,
        title: "Viral Content Creator",
        description: "Create content that gets 1000+ views/shares using psychology principles",
        icon: Zap,
        duration: "3 days",
        difficulty: "Beginner",
        color: "primary",
        requiredLessons: [2],
        skills: ["Social Media Strategy", "Emotional Triggers", "Creative Content"]
      },
      {
        id: 5,
        title: "Brand Story Campaign",
        description: "Create a compelling brand story that resonates with your target audience",
        icon: BookOpen,
        duration: "1 week",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2, 4],
        skills: ["Storytelling", "Brand Positioning", "Content Strategy"]
      },
      {
        id: 6,
        title: "Growth Hacking Experiment",
        description: "Grow an audience by 500+ followers using creative growth tactics",
        icon: Rocket,
        duration: "2 weeks",
        difficulty: "Advanced",
        color: "primary",
        requiredLessons: [2, 3],
        skills: ["Growth Hacking", "Community Building", "Data Analysis"]
      }
    ]
  },
  networking: {
    title: "Networking & Communication",
    description: "Build meaningful professional relationships",
    icon: Users,
    color: "secondary",
    required: 1,
    challenges: [
      {
        id: 7,
        title: "Network Expansion",
        description: "Make 5 meaningful professional connections in your target industry",
        icon: Users,
        duration: "2 weeks",
        difficulty: "Beginner",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Networking", "Communication", "Relationship Building"]
      },
      {
        id: 8,
        title: "Mentor Connection",
        description: "Find and connect with an industry mentor who agrees to monthly calls",
        icon: Heart,
        duration: "3 weeks",
        difficulty: "Intermediate",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Relationship Building", "Value Proposition", "Long-term Thinking"]
      },
      {
        id: 9,
        title: "Community Leadership",
        description: "Organize and host a networking event for 20+ professionals",
        icon: Crown,
        duration: "1 month",
        difficulty: "Advanced",
        color: "secondary",
        requiredLessons: [3, 4],
        skills: ["Event Planning", "Leadership", "Community Building"]
      }
    ]
  },
  innovation: {
    title: "Innovation & Product",
    description: "Create innovative solutions and build products",
    icon: Lightbulb,
    color: "warning",
    required: 1,
    challenges: [
      {
        id: 10,
        title: "Innovation Under Constraints",
        description: "Solve a real problem using only free resources and tools",
        icon: Lightbulb,
        duration: "1 week",
        difficulty: "Beginner",
        color: "warning",
        requiredLessons: [4],
        skills: ["Creative Constraints", "Resource Efficiency", "Innovation"]
      },
      {
        id: 11,
        title: "The MVP Launch",
        description: "Build and launch a minimum viable product in 30 days",
        icon: Rocket,
        duration: "30 days",
        difficulty: "Intermediate",
        color: "warning",
        requiredLessons: [1, 2, 4],
        skills: ["Product Development", "Marketing", "Sales", "Problem-Solving"]
      },
      {
        id: 12,
        title: "Patent & Prototype",
        description: "Create a unique invention, build a prototype, and file a provisional patent",
        icon: Cog,
        duration: "6 weeks",
        difficulty: "Advanced",
        color: "warning",
        requiredLessons: [1, 4],
        skills: ["Invention", "Prototyping", "Intellectual Property", "Technical Skills"]
      }
    ]
  }
};

export const ChallengesSection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { completedLessons, loading } = useLessonProgress();
  
  // Calculate unlocked challenges per category
  const getCategoryStats = (categoryKey: string) => {
    const category = challengeCategories[categoryKey as keyof typeof challengeCategories];
    const unlockedChallenges = category.challenges.filter(challenge => 
      challenge.requiredLessons.every(lessonId => completedLessons.includes(lessonId))
    );
    return {
      total: category.challenges.length,
      unlocked: unlockedChallenges.length,
      required: category.required,
      category
    };
  };

  // Calculate stats for all categories
  const categoryStats = Object.keys(challengeCategories).map(key => ({
    key,
    ...getCategoryStats(key)
  }));

  const totalChallenges = categoryStats.reduce((acc, stat) => acc + stat.total, 0);
  const totalUnlocked = categoryStats.reduce((acc, stat) => acc + stat.unlocked, 0);
  const totalRequired = categoryStats.reduce((acc, stat) => acc + stat.required, 0) + 2; // +2 for free choice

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
          Choose challenges to complete from each category, then explore additional challenges freely. You need to complete a minimum from each category plus 2 free choice challenges.
        </p>
        
        {/* Overall Progress */}
        <div className="bg-card rounded-lg p-6 border border-border/50 max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Total Progress</h3>
            <span className="text-sm text-muted-foreground">{totalUnlocked}/{totalChallenges} unlocked</span>
          </div>
          <Progress value={(totalUnlocked / totalChallenges) * 100} className="h-3 mb-2" />
          <p className="text-sm text-muted-foreground">
            Complete lessons to unlock more challenges
          </p>
        </div>
      </div>

      {/* Category Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categoryStats.map((stat) => {
          const IconComponent = stat.category.icon;
          return (
            <div key={stat.key} className="bg-card rounded-lg p-4 border border-border/50">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-full bg-${stat.category.color}/20`}>
                  <IconComponent className={`h-5 w-5 text-${stat.category.color}`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{stat.category.title}</h4>
                  <p className="text-xs text-muted-foreground">
                    Need {stat.required} • {stat.unlocked}/{stat.total} unlocked
                  </p>
                </div>
              </div>
              <Progress value={(stat.unlocked / stat.total) * 100} className="h-2" />
            </div>
          );
        })}
        
        {/* Free Choice Progress */}
        <div className="bg-card rounded-lg p-4 border border-border/50 md:col-span-2">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-full bg-primary/20">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-sm">Free Choice</h4>
              <p className="text-xs text-muted-foreground">
                Complete 2 additional challenges from any category
              </p>
            </div>
          </div>
          <Progress value={0} className="h-2" />
        </div>
      </div>

      {/* Challenge Categories */}
      {categoryStats.map((stat) => {
        const IconComponent = stat.category.icon;
        
        return (
          <div key={stat.key} className="space-y-4">
            {/* Category Header */}
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full bg-${stat.category.color}/20`}>
                <IconComponent className={`h-6 w-6 text-${stat.category.color}`} />
              </div>
              <div>
                <h3 className="text-xl font-heading font-bold">{stat.category.title}</h3>
                <p className="text-muted-foreground text-sm">{stat.category.description}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Complete {stat.required} challenge{stat.required > 1 ? 's' : ''} from this category
                </p>
              </div>
            </div>

            {/* Challenges Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stat.category.challenges.map((challenge) => {
                const ChallengeIcon = challenge.icon;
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
                      <div className="absolute top-3 right-3">
                        <div className="p-1 rounded-full bg-muted">
                          <Lock className="h-3 w-3 text-muted-foreground" />
                        </div>
                      </div>
                    )}

                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${
                          locked 
                            ? 'bg-muted/50' 
                            : `bg-${challenge.color}/20`
                        }`}>
                          <ChallengeIcon className={`h-5 w-5 ${
                            locked 
                              ? 'text-muted-foreground' 
                              : `text-${challenge.color}`
                          }`} />
                        </div>
                        <div className="flex-1">
                          <CardTitle className={`text-base ${locked ? 'text-muted-foreground' : ''}`}>
                            {challenge.title}
                          </CardTitle>
                          <CardDescription className="text-sm mt-1 line-clamp-2">
                            {challenge.description}
                          </CardDescription>
                          <div className="flex items-center gap-3 mt-2">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">{challenge.duration}</span>
                            </div>
                            <Badge className={getDifficultyColor(challenge.difficulty)}>
                              {challenge.difficulty}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        {/* Skills */}
                        <div className="flex flex-wrap gap-1">
                          {challenge.skills.map((skill, index) => (
                            <Badge 
                              key={index} 
                              variant="outline" 
                              className={`text-xs ${locked ? "opacity-50" : ""}`}
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>

                        {/* Required Lessons */}
                        {locked && (
                          <div className="bg-muted/30 rounded-lg p-2">
                            <p className="text-xs font-medium text-muted-foreground mb-1">
                              Required Lessons:
                            </p>
                            <p className="text-xs text-muted-foreground">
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
                              <Lock className="h-3 w-3 mr-2" />
                              Complete Lessons
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3 mr-2" />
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
          </div>
        );
      })}

      {/* Encouragement Section */}
      <div className="text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-8 border border-primary/20">
        <Trophy className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-heading font-bold mb-4">
          🎯 Your Challenge Journey Awaits!
        </h3>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Complete the required number of challenges from each category, then choose 2 additional challenges that interest you most. Each challenge builds real entrepreneurial skills through hands-on practice.
        </p>
        {totalUnlocked === 0 && (
          <Button 
            size="lg" 
            className="hover-lift"
            onClick={() => navigate('/')}
          >
            Complete Mini-Lessons First
          </Button>
        )}
      </div>
    </div>
  );
};