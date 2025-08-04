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
    required: 4,
    challenges: [
      {
        id: 1,
        title: "Turn $20 into $200 in 1 Hour",
        description: "Take a single $20 bill and attempt to grow it into $200 in just 1 hour",
        icon: DollarSign,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "success",
        requiredLessons: [1],
        skills: ["ROI Thinking", "Fast Decision Making", "Opportunity Recognition"]
      },
      {
        id: 2,
        title: "Sell Lemonade & Then the Empty Cups",
        description: "Set up a lemonade stand, then try to sell the empty cups for more than the lemonade",
        icon: TrendingUp,
        duration: "2 days",
        difficulty: "Beginner",
        color: "success",
        requiredLessons: [1],
        skills: ["Value Perception", "Creative Thinking", "Sales Strategy"]
      },
      {
        id: 3,
        title: "Trade a Paperclip Up",
        description: "Begin with a paperclip and trade it up for something of greater value within an hour",
        icon: Handshake,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1, 3],
        skills: ["Negotiation", "Value Creation", "Bartering"]
      },
      {
        id: 4,
        title: "Barter a Pack of Starburst for Breakfast",
        description: "Use social skills to trade candy until you've earned a full breakfast",
        icon: Heart,
        duration: "1-2 hours",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1, 3],
        skills: ["Social Capital", "Persuasion", "Creative Trading"]
      },
      {
        id: 5,
        title: "Thrift Store Flip",
        description: "Buy a thrift store item under $10 and resell it for profit within 24 hours",
        icon: TrendingUp,
        duration: "24 hours",
        difficulty: "Beginner",
        color: "success",
        requiredLessons: [1],
        skills: ["Market Research", "Value Recognition", "Quick Sales"]
      },
      {
        id: 6,
        title: "Create & Sell a Simple Product",
        description: "Design and produce a low-cost product, then market and sell it",
        icon: Cog,
        duration: "1 week",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1, 2],
        skills: ["Product Development", "Branding", "Customer Service"]
      },
      {
        id: 7,
        title: "Commission Partnership",
        description: "Partner with a local business to sell their product on commission",
        icon: Handshake,
        duration: "1 week",
        difficulty: "Advanced",
        color: "success",
        requiredLessons: [1, 3],
        skills: ["Partnership", "Professional Sales", "Collaboration"]
      },
      {
        id: 8,
        title: "Service for $50+",
        description: "Offer a skill-based service and generate at least $50 in one week",
        icon: DollarSign,
        duration: "1 week",
        difficulty: "Intermediate",
        color: "success",
        requiredLessons: [1],
        skills: ["Service Delivery", "Time Management", "Customer Relations"]
      }
    ]
  },
  marketing: {
    title: "Social Media Marketing",
    description: "Create compelling content and marketing campaigns",
    icon: Megaphone,
    color: "primary",
    required: 5,
    challenges: [
      {
        id: 9,
        title: "Daily Content for a Week",
        description: "Post content daily for a week, analyzing engagement and making data-driven adjustments",
        icon: Zap,
        duration: "7 days",
        difficulty: "Beginner",
        color: "primary",
        requiredLessons: [2],
        skills: ["Content Planning", "Analytics", "Consistency"]
      },
      {
        id: 10,
        title: "Celebrity Response Challenge",
        description: "Attempt to get a verified celebrity to respond to your social media post in an hour",
        icon: Crown,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "primary",
        requiredLessons: [2],
        skills: ["Creative Outreach", "Timing", "Engagement Strategy"]
      },
      {
        id: 11,
        title: "Create a Viral Challenge",
        description: "Create a viral challenge and get as many people as possible to participate",
        icon: Rocket,
        duration: "3 days",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2],
        skills: ["Trend Creation", "Shareability", "Community Building"]
      },
      {
        id: 12,
        title: "One-Day Contest",
        description: "Run a one-day contest to grow social media engagement",
        icon: Target,
        duration: "1 day",
        difficulty: "Beginner",
        color: "primary",
        requiredLessons: [2],
        skills: ["Promotional Tactics", "Call-to-Action", "Engagement"]
      },
      {
        id: 13,
        title: "Stranger Selfie Campaign",
        description: "Get as many strangers as possible to take selfies with you and post with a set hashtag",
        icon: Users,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2, 3],
        skills: ["Guerrilla Marketing", "Personal Branding", "Social Proof"]
      },
      {
        id: 14,
        title: "Entrepreneurship Meme",
        description: "Create a meme related to entrepreneurship and track its shares",
        icon: BookOpen,
        duration: "2 days",
        difficulty: "Beginner",
        color: "primary",
        requiredLessons: [2],
        skills: ["Humor Marketing", "Cultural Relevance", "Viral Content"]
      },
      {
        id: 15,
        title: "A/B Test Content",
        description: "Make two advertisement videos for the same product and compare engagement",
        icon: TrendingUp,
        duration: "3 days",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2],
        skills: ["A/B Testing", "Video Production", "Marketing Psychology"]
      },
      {
        id: 16,
        title: "100 Engagements in 24h",
        description: "Generate 100 likes/comments on a single post within 24 hours",
        icon: Heart,
        duration: "24 hours",
        difficulty: "Intermediate",
        color: "primary",
        requiredLessons: [2],
        skills: ["Viral Content", "Timing", "Audience Engagement"]
      }
    ]
  },
  networking: {
    title: "Networking & Negotiation",
    description: "Build meaningful professional relationships and negotiation skills",
    icon: Users,
    color: "secondary",
    required: 3,
    challenges: [
      {
        id: 17,
        title: "Celebrity Phone Challenge",
        description: "Get as many verified celebrities on the phone as possible in an hour",
        icon: Crown,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Bold Outreach", "Persistence", "Creative Contact"]
      },
      {
        id: 18,
        title: "Store Discount Negotiation",
        description: "Negotiate a discount at a store and document the experience",
        icon: Handshake,
        duration: "1 day",
        difficulty: "Beginner",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Negotiation", "Persuasion", "Value Framing"]
      },
      {
        id: 19,
        title: "Stranger Item Borrowing",
        description: "Convince a stranger to lend you a unique item for 24 hours",
        icon: Heart,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Trust Building", "Communication", "Relationship Formation"]
      },
      {
        id: 20,
        title: "Ridiculous Item Collection",
        description: "Collect ten semi-ridiculous items from strangers (green sock, shoelace, etc.)",
        icon: Target,
        duration: "1 hour",
        difficulty: "Intermediate",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Confidence", "People Skills", "Creative Requests"]
      },
      {
        id: 21,
        title: "Business Event Sponsorship",
        description: "Convince a local business to sponsor a mini-event or giveaway",
        icon: Handshake,
        duration: "5 days",
        difficulty: "Advanced",
        color: "secondary",
        requiredLessons: [3, 1],
        skills: ["Partnership Pitching", "Value Proposition", "Event Planning"]
      },
      {
        id: 22,
        title: "Influencer Collaboration",
        description: "Partner with an influencer or small business to cross-promote on social media",
        icon: Users,
        duration: "3-5 days",
        difficulty: "Intermediate",
        color: "secondary",
        requiredLessons: [3, 2],
        skills: ["Collaboration", "Brand Alignment", "Mutual Benefits"]
      },
      {
        id: 23,
        title: "Mentor Interview",
        description: "Find a mentor and document a 15-minute conversation about entrepreneurship",
        icon: Heart,
        duration: "3 days",
        difficulty: "Beginner",
        color: "secondary",
        requiredLessons: [3],
        skills: ["Mentorship", "Active Listening", "Professional Relationships"]
      }
    ]
  },
  creativity: {
    title: "Creativity & Problem-Solving",
    description: "Unleash innovation and creative problem-solving skills",
    icon: Lightbulb,
    color: "warning",
    required: 3,
    challenges: [
      {
        id: 24,
        title: "1000-Piece Puzzle in One Hour",
        description: "Complete a 1000-piece puzzle in one hour using only teamwork and strategy",
        icon: Target,
        duration: "1 hour",
        difficulty: "Advanced",
        color: "warning",
        requiredLessons: [4],
        skills: ["Team Collaboration", "Strategic Planning", "Time Management"]
      },
      {
        id: 25,
        title: "AI Business Idea Generator",
        description: "Use AI tools to generate an innovative business idea and pitch it",
        icon: Lightbulb,
        duration: "2 days",
        difficulty: "Intermediate",
        color: "warning",
        requiredLessons: [4],
        skills: ["AI Integration", "Innovation", "Pitch Development"]
      },
      {
        id: 26,
        title: "Failed Campaign Redesign",
        description: "Reverse-engineer a failed social media campaign and improve it",
        icon: TrendingUp,
        duration: "2-3 days",
        difficulty: "Intermediate",
        color: "warning",
        requiredLessons: [4, 2],
        skills: ["Critical Analysis", "Campaign Optimization", "Strategic Thinking"]
      },
      {
        id: 27,
        title: "Attention-Grabbing Marketing Stunt",
        description: "Design and launch a one-day marketing stunt that captures attention",
        icon: Zap,
        duration: "2 days",
        difficulty: "Advanced",
        color: "warning",
        requiredLessons: [4, 2],
        skills: ["Bold Marketing", "Creative Stunts", "Attention Generation"]
      },
      {
        id: 28,
        title: "Pop-up Imaginary Product",
        description: "Host a pop-up experience that markets an imaginary product",
        icon: Rocket,
        duration: "2-3 days",
        difficulty: "Advanced",
        color: "warning",
        requiredLessons: [4, 2],
        skills: ["Immersive Branding", "Storytelling", "Experience Design"]
      },
      {
        id: 29,
        title: "Fake Product Commercial",
        description: "Create a humorous fake product and make a commercial for it",
        icon: BookOpen,
        duration: "2 days",
        difficulty: "Beginner",
        color: "warning",
        requiredLessons: [4],
        skills: ["Humor Marketing", "Video Production", "Creative Storytelling"]
      },
      {
        id: 30,
        title: "Mini Escape Room",
        description: "Build a mini escape room experience using items from your house",
        icon: Cog,
        duration: "2 days",
        difficulty: "Intermediate",
        color: "warning",
        requiredLessons: [4],
        skills: ["Experience Design", "Logical Thinking", "User Experience"]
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
  const totalRequired = categoryStats.reduce((acc, stat) => acc + stat.required, 0) + 5; // +5 for free choice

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
                Complete 5 additional challenges from any category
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