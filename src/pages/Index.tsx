
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MiniLessonsSection } from "@/components/MiniLessons/MiniLessonsSection";
import { ChallengesSection } from "@/components/ChallengesSection";
import { UserProfile } from "@/components/Navigation/UserProfile";
import { useAuth } from "@/contexts/AuthContext";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { 
  BookOpen, 
  Trophy, 
  Users, 
  Target,
  Zap,
  Heart,
  ArrowRight,
  CheckCircle,
  TrendingUp
} from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { completedLessons, loading } = useLessonProgress();
  const [activeTab, setActiveTab] = useState("lessons");

  const totalLessons = 4;
  const progressPercentage = (completedLessons.length / totalLessons) * 100;
  const allLessonsComplete = completedLessons.length === totalLessons;

  const stats = [
    {
      icon: BookOpen,
      label: "Lessons Complete",
      value: `${completedLessons.length}/${totalLessons}`,
      color: "text-primary"
    },
    {
      icon: Trophy,
      label: "Challenges Unlocked",
      value: allLessonsComplete ? "5" : "Locked",
      color: "text-warning"
    },
    {
      icon: TrendingUp,
      label: "Progress",
      value: `${Math.round(progressPercentage)}%`,
      color: "text-success"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-heading font-bold">Entrepreneur Academy</h1>
                <p className="text-sm text-muted-foreground">Learn by doing</p>
              </div>
            </div>
            
      <UserProfile 
        isAuthenticated={!!user}
        onSignIn={() => navigate('/auth')}
        onSignOut={() => {}}
      />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-heading font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Master Entrepreneurship Through Action
            </h2>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              Learn essential business skills through bite-sized lessons, then apply them in real-world challenges. 
              From ROI thinking to viral marketing, build the mindset and skills every entrepreneur needs.
            </p>
            
            {user && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {stats.map((stat, index) => (
                  <Card key={index} className="bg-card/50 border-border/50">
                    <CardContent className="p-6 text-center">
                      <stat.icon className={`h-8 w-8 mx-auto mb-3 ${stat.color}`} />
                      <div className="text-2xl font-bold mb-1">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
            <TabsTrigger value="lessons" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Mini-Lessons
            </TabsTrigger>
            <TabsTrigger value="challenges" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              Challenges
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lessons" className="space-y-8">
            <MiniLessonsSection />
          </TabsContent>

          <TabsContent value="challenges" className="space-y-8">
            <ChallengesSection />
          </TabsContent>
        </Tabs>

        {/* Learning Path */}
        {user && (
          <div className="mt-16 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-2xl p-8 border border-primary/10">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-heading font-bold mb-4">Your Learning Journey</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Follow this proven path from foundational concepts to real-world application
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className={`p-4 rounded-full mx-auto mb-4 w-16 h-16 flex items-center justify-center ${
                  completedLessons.length > 0 ? 'bg-success/20 text-success' : 'bg-primary/20 text-primary'
                }`}>
                  {completedLessons.length > 0 ? (
                    <CheckCircle className="h-8 w-8" />
                  ) : (
                    <BookOpen className="h-8 w-8" />
                  )}
                </div>
                <h4 className="font-semibold mb-2">Learn Fundamentals</h4>
                <p className="text-sm text-muted-foreground">Master core concepts through interactive mini-lessons</p>
              </div>
              
              <div className="flex items-center justify-center">
                <ArrowRight className="h-6 w-6 text-muted-foreground" />
              </div>
              
              <div className="text-center">
                <div className={`p-4 rounded-full mx-auto mb-4 w-16 h-16 flex items-center justify-center ${
                  allLessonsComplete ? 'bg-warning/20 text-warning' : 'bg-muted/20 text-muted-foreground'
                }`}>
                  <Trophy className="h-8 w-8" />
                </div>
                <h4 className="font-semibold mb-2">Take Challenges</h4>
                <p className="text-sm text-muted-foreground">Apply knowledge in real-world scenarios</p>
              </div>
              
              <div className="flex items-center justify-center">
                <ArrowRight className="h-6 w-6 text-muted-foreground" />
              </div>
              
              <div className="text-center">
                <div className="p-4 rounded-full bg-muted/20 text-muted-foreground mx-auto mb-4 w-16 h-16 flex items-center justify-center">
                  <Zap className="h-8 w-8" />
                </div>
                <h4 className="font-semibold mb-2">Build & Launch</h4>
                <p className="text-sm text-muted-foreground">Create your own entrepreneurial projects</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
