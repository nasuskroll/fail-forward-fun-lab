import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Rocket, 
  Trophy, 
  Users, 
  Target, 
  Zap, 
  Heart,
  Menu,
  X,
  BookOpen,
  Award,
  Star,
  TrendingUp,
  CheckCircle
} from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import { CelebrationModal } from "@/components/CelebrationModal";
import { AchievementBadge } from "@/components/AchievementBadge";
import { AuthModal } from "@/components/Auth/AuthModal";
import { UserProfile } from "@/components/Navigation/UserProfile";
import { PortfolioGrid } from "@/components/Portfolio/PortfolioGrid";
import { BadgeShowcase } from "@/components/Badges/BadgeShowcase";
import { SocialFeed } from "@/components/Social/SocialFeed";
import { MiniLessonsSection } from "@/components/MiniLessons/MiniLessonsSection";
import { useToast } from "@/hooks/use-toast";
import heroImage from "@/assets/hero-image.jpg";

const Index = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Check URL for tab parameter
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || "dashboard";
  const [activeTab, setActiveTab] = useState(initialTab);
  
  const { toast } = useToast();

  const handleSignIn = () => {
    setIsAuthenticated(true);
    setShowAuthModal(false);
    setShowCelebration(true);
    toast({
      title: "Welcome to Fail Forward!",
      description: "Ready to start your entrepreneurial journey?",
    });
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    setActiveTab("dashboard");
    toast({
      title: "Signed out",
      description: "Come back anytime to continue your journey!",
    });
  };

  const NavigationTabs = () => (
    <div className="border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur-sm z-40">
      <div className="container mx-auto px-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2">
              <Rocket className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-heading font-bold">Fail Forward</h1>
            </div>
            
            <div className="hidden md:block">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="lessons">Lessons</TabsTrigger>
                <TabsTrigger value="challenges">Challenges</TabsTrigger>
                <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
                <TabsTrigger value="badges">Badges</TabsTrigger>
                <TabsTrigger value="community">Community</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex items-center gap-2">
              <UserProfile 
                isAuthenticated={isAuthenticated}
                onSignIn={() => setShowAuthModal(true)}
                onSignOut={handleSignOut}
              />
              
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-4">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="lessons">Lessons</TabsTrigger>
                <TabsTrigger value="challenges">Challenges</TabsTrigger>
                <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
                <TabsTrigger value="badges">Badges</TabsTrigger>
                <TabsTrigger value="community">Community</TabsTrigger>
              </TabsList>
            </div>
          )}
        </Tabs>
      </div>
    </div>
  );

  const DashboardContent = () => (
    <div className="space-y-16">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <div className="space-y-4">
          <h2 className="text-hero font-heading">
            Learn Through Failure
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Master entrepreneurship through bold experiments, creative failure, and meaningful reflection.
          </p>
        </div>

        {/* Hero Image */}
        <div className="relative max-w-4xl mx-auto">
          <img 
            src={heroImage} 
            alt="Diverse entrepreneurs collaborating and learning"
            className="w-full h-64 md:h-80 object-cover rounded-lg shadow-lg"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg" />
        </div>
        
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 max-w-3xl mx-auto">
          <p className="text-lg font-medium text-primary mb-2">
            🎯 Remember: In this class, FAILURE is the point!
          </p>
          <p className="text-muted-foreground">
            You're not expected to succeed at every challenge. If you're doing it right, you'll mess up, 
            feel awkward, and some ideas won't work. That's exactly what we want!
          </p>
        </div>
        
        {!isAuthenticated && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="hero" 
              size="xl" 
              className="hover-lift"
              onClick={() => setShowAuthModal(true)}
            >
              Start Your Journey
            </Button>
            <Button 
              variant="outline" 
              size="xl" 
              className="hover-lift"
              onClick={() => setActiveTab("lessons")}
            >
              View Lessons
            </Button>
          </div>
        )}

        {isAuthenticated && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="hero" 
              size="xl" 
              className="hover-lift"
              onClick={() => setActiveTab("lessons")}
            >
              Continue Learning
            </Button>
            <Button 
              variant="outline" 
              size="xl" 
              className="hover-lift"
              onClick={() => setActiveTab("portfolio")}
            >
              View Portfolio
            </Button>
          </div>
        )}
      </div>

      {isAuthenticated && (
        <>
          {/* Progress Overview */}
          <div>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-heading font-bold mb-2">Your Progress</h2>
              <p className="text-muted-foreground">Track your journey through entrepreneurship</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card className="card-glow hover-lift">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Mini-Lessons</CardTitle>
                  <CardDescription>Foundation learning</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="progress-ring">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-sm font-medium">1/4</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Getting Started</p>
                      <p className="text-xs text-muted-foreground">Complete 4 lessons</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-glow hover-lift">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Challenges</CardTitle>
                  <CardDescription>Bold experiments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="progress-ring">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-sm font-medium">12/20</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">In Progress</p>
                      <p className="text-xs text-muted-foreground">Complete 20 challenges</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-glow hover-lift">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Portfolio</CardTitle>
                  <CardDescription>Your showcase</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="progress-ring">
                      <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-sm font-medium">8</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Projects</p>
                      <p className="text-xs text-muted-foreground">Building your story</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-glow hover-lift">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Badges</CardTitle>
                  <CardDescription>Achievements</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="progress-ring">
                      <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                        <Trophy className="h-6 w-6 text-success" />
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium">8 Earned</p>
                      <p className="text-xs text-muted-foreground">Keep going!</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="bg-card rounded-lg p-6 border border-border/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Overall Progress</h3>
                <span className="text-sm text-muted-foreground">68% Complete</span>
              </div>
              <Progress value={68} className="h-2" />
              <p className="text-sm text-muted-foreground mt-2">
                You're making excellent progress! Keep pushing forward and remember - every failure is learning.
              </p>
            </div>
          </div>

          {/* Mini-Lessons Progress */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-heading font-bold mb-2">Mini-Lessons Progress</h2>
                <p className="text-muted-foreground">Master the fundamentals before diving into challenges</p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setActiveTab("lessons")}
                className="hover-lift"
              >
                View All Lessons
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <Card className="border-success/50 bg-success/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-success/20">
                      <Target className="h-5 w-5 text-success" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">Sales & ROI Fundamentals</h3>
                        <CheckCircle className="h-4 w-4 text-success" />
                      </div>
                      <p className="text-sm text-muted-foreground">15 min • Completed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-primary/50 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-secondary/20">
                      <Zap className="h-5 w-5 text-secondary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">Social Media Marketing</h3>
                        <Badge className="badge-primary">Next</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">20 min • Ready to start</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/30 bg-muted/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-muted/50">
                      <Users className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-muted-foreground">Networking & Negotiation</h3>
                        <Badge variant="outline" className="opacity-50">Locked</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">18 min • Complete previous lesson</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/30 bg-muted/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-muted/50">
                      <Heart className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-muted-foreground">Creativity & Problem-Solving</h3>
                        <Badge variant="outline" className="opacity-50">Locked</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">12 min • Complete previous lessons</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-6 border border-primary/20 text-center">
              <h3 className="text-lg font-semibold mb-2">🎯 Next: Social Media Marketing</h3>
              <p className="text-muted-foreground mb-4">
                Learn how to create viral content and master digital marketing strategies
              </p>
              <Button onClick={() => setActiveTab("lessons")} className="hover-lift">
                Continue Learning
              </Button>
            </div>
          </div>
          
          {/* Recent Activity */}
          <div>
            <h2 className="text-2xl font-heading font-bold mb-6">Recent Activity</h2>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border/50">
                <div className="p-2 rounded-full bg-success/20">
                  <Trophy className="h-5 w-5 text-success" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Earned "Network Ninja" badge</p>
                  <p className="text-sm text-muted-foreground">1 hour ago • Networking</p>
                </div>
                <Badge className="badge-earned">+100 XP</Badge>
              </div>
              
              <div className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border/50">
                <div className="p-2 rounded-full bg-primary/20">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Completed "Negotiated Free Coffee" challenge</p>
                  <p className="text-sm text-muted-foreground">3 hours ago • Networking</p>
                </div>
                <Badge className="badge-earned">+50 XP</Badge>
              </div>
              
              <div className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border/50">
                <div className="p-2 rounded-full bg-secondary/20">
                  <Heart className="h-5 w-5 text-secondary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Received 5 likes on portfolio post</p>
                  <p className="text-sm text-muted-foreground">5 hours ago • Community</p>
                </div>
                <Badge variant="outline">Social</Badge>
              </div>
            </div>
          </div>
        </>
      )}

      
      {/* Challenge Categories - Only show if lessons are complete or as preview */}
      <div>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-heading font-bold mb-2">Challenge Categories</h2>
          <p className="text-muted-foreground">Your next step after completing all mini-lessons</p>
        </div>
        
        {/* Completion status indicator */}
        <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 mb-6 max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="h-5 w-5 text-warning" />
            <p className="font-medium text-warning">Complete Mini-Lessons First</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Finish all 4 mini-lessons to unlock the full challenge library. You're currently 1/4 complete.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 opacity-60">
          <Card className="card-challenge relative">
            <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center z-10">
              <div className="text-center">
                <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-muted-foreground">Complete Lessons</p>
              </div>
            </div>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-primary/20">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Sales & ROI</CardTitle>
                  <CardDescription>4 required</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Learn the fundamentals of selling and generating returns through real-world challenges.
              </p>
              <div className="flex items-center gap-2">
                <Badge className="badge-locked">Locked</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="card-challenge relative">
            <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center z-10">
              <div className="text-center">
                <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-muted-foreground">Complete Lessons</p>
              </div>
            </div>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-secondary/20">
                  <Zap className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Social Media</CardTitle>
                  <CardDescription>5 required</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Master digital marketing and viral strategies through hands-on experiments.
              </p>
              <div className="flex items-center gap-2">
                <Badge className="badge-locked">Locked</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="card-challenge relative">
            <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center z-10">
              <div className="text-center">
                <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-muted-foreground">Complete Lessons</p>
              </div>
            </div>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-success/20">
                  <Users className="h-6 w-6 text-success" />
                </div>
                <div>
                  <CardTitle className="text-lg">Networking</CardTitle>
                  <CardDescription>3 required</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Build connections and negotiate like a pro through bold outreach challenges.
              </p>
              <div className="flex items-center gap-2">
                <Badge className="badge-locked">Locked</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="card-challenge relative">
            <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center z-10">
              <div className="text-center">
                <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium text-muted-foreground">Complete Lessons</p>
              </div>
            </div>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-warning/20">
                  <Heart className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <CardTitle className="text-lg">Creativity</CardTitle>
                  <CardDescription>3 required</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Solve problems creatively and think outside the box with innovative tasks.
              </p>
              <div className="flex items-center gap-2">
                <Badge className="badge-locked">Locked</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Encouragement Section */}
      <div className="text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-8 border border-primary/20">
        <h2 className="text-celebration font-heading text-2xl mb-4">
          🎯 Start with Mini-Lessons!
        </h2>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Master the fundamentals first, then dive into bold challenges. Every expert was once a beginner who never gave up.
        </p>
        <Button 
          size="lg" 
          className="hover-lift"
          onClick={() => setActiveTab("lessons")}
        >
          Begin Your Learning Journey
        </Button>
      </div>
    </div>
  );

  const ChallengesContent = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-heading font-bold mb-2">Entrepreneurship Challenges</h2>
        <p className="text-muted-foreground">
          Complete 20 challenges across 4 categories to master entrepreneurial skills
        </p>
      </div>
      
      <div className="text-center py-12">
        <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-xl font-semibold mb-2">Challenge System Coming Soon</h3>
        <p className="text-muted-foreground">
          Interactive challenge tracking and submission system in development
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      <NavigationTabs />
      
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsContent value="dashboard" className="mt-0">
            <DashboardContent />
          </TabsContent>
          
          <TabsContent value="lessons" className="mt-0">
            <MiniLessonsSection />
          </TabsContent>
          
          <TabsContent value="challenges" className="mt-0">
            <ChallengesContent />
          </TabsContent>
          
          <TabsContent value="portfolio" className="mt-0">
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-3xl font-heading font-bold mb-2">Portfolio Showcase</h2>
                <p className="text-muted-foreground">
                  Explore completed challenges and learn from the community
                </p>
              </div>
              <PortfolioGrid />
            </div>
          </TabsContent>
          
          <TabsContent value="badges" className="mt-0">
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-3xl font-heading font-bold mb-2">Achievement Badges</h2>
                <p className="text-muted-foreground">
                  Track your progress and celebrate your achievements
                </p>
              </div>
              <BadgeShowcase />
            </div>
          </TabsContent>
          
          <TabsContent value="community" className="mt-0">
            <SocialFeed />
          </TabsContent>
        </Tabs>
      </div>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
      
      <CelebrationModal 
        isOpen={showCelebration} 
        onClose={() => setShowCelebration(false)}
        title="Welcome to Fail Forward!"
        description="Your entrepreneurial journey starts now. Remember: failure is just learning in disguise!"
      />
    </div>
  );
};

export default Index;
