
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MiniLessonsSection } from "@/components/MiniLessons/MiniLessonsSection";
import { ChallengesSection } from "@/components/ChallengesSection";
import { StudentPortfolio } from "@/components/Portfolio/StudentPortfolio";
import { SimplifiedTeacherDashboard } from "@/components/Teacher/SimplifiedTeacherDashboard";
import { EvidenceTracker } from "@/components/Progress/EvidenceTracker";
import { UserProfile } from "@/components/Navigation/UserProfile";
import { WelcomeModal } from "@/components/Onboarding/WelcomeModal";
import { useAuth } from "@/contexts/AuthContext";
import { usePortfolioSharing } from "@/hooks/usePortfolioSharing";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useChallengeProgress } from "@/hooks/useChallengeProgress";
import { supabase } from "@/integrations/supabase/client";
import { CelebrationModal } from "@/components/CelebrationModal";
import { useCelebration } from "@/hooks/useCelebration";
import { GettingStartedSection } from "@/components/Onboarding/GettingStartedSection";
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
  const { user, signOut } = useAuth();
  const { getSharedPortfolio } = usePortfolioSharing();
  const { completedLessons, loading: lessonsLoading } = useLessonProgress();
  const { completedChallenges, loading: challengesLoading } = useChallengeProgress();
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const portfolioParam = params.get('portfolio');
    if (portfolioParam) {
      return 'portfolio';
    }
    return params.get('tab') || 'lessons';
  });
  const [userRole, setUserRole] = useState<string>('student');
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastCompletedChallenge, setLastCompletedChallenge] = useState<number | null>(null);
  const { celebrationState, stopCelebration } = useCelebration();
  const [isSharedView, setIsSharedView] = useState(false);
  const [sharedPortfolioToken, setSharedPortfolioToken] = useState<string | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const portfolioParam = params.get('portfolio');
    if (portfolioParam) {
      setIsSharedView(true);
      setSharedPortfolioToken(portfolioParam);
      setActiveTab('portfolio');
    }

    const fetchUserProfile = async () => {
      if (user) {
        try {
          const { data } = await supabase
            .from('profiles')
            .select('onboarding_completed')
            .eq('id', user.id)
            .single();
          
          const { data: role, error: roleError } = await supabase.rpc('get_current_user_role');
          if (roleError) throw roleError;
          if (role) {
            setUserRole(role);
            // Set default tab based on role (but not if we're in shared view)
            if (!portfolioParam && (role === 'teacher' || role === 'admin')) {
              setActiveTab('teacher');
            }
          }
          
          // Check if onboarding needs to be shown
          if (data && !data.onboarding_completed) {
            setShowWelcomeModal(true);
          }
          setOnboardingChecked(true);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setOnboardingChecked(true);
        }
      }
    };

    fetchUserProfile();
  }, [user]);

  // Listen for celebration triggers
  useEffect(() => {
    if (celebrationState.isActive && !showCelebration) {
      setShowCelebration(true);
    }
  }, [celebrationState.isActive, showCelebration]);

  // Monitor completed challenges for celebration
  useEffect(() => {
    if (completedChallenges.length > 0) {
      const newest = Math.max(...completedChallenges);
      if (lastCompletedChallenge !== newest) {
        setLastCompletedChallenge(newest);
      }
    }
  }, [completedChallenges, lastCompletedChallenge]);

  const handleCloseCelebration = () => {
    setShowCelebration(false);
    stopCelebration();
  };

  const handleCompleteOnboarding = async () => {
    setShowWelcomeModal(false);
    if (user) {
      try {
        await supabase
          .from('profiles')
          .update({ onboarding_completed: true })
          .eq('id', user.id);
      } catch (error) {
        console.error('Error updating onboarding status:', error);
      }
    }
  };

  const totalLessons = 4;
  const totalChallenges = 20;
  const totalActivities = totalLessons + totalChallenges;
  const completedActivities = completedLessons.length + completedChallenges.length;
  const progressPercentage = (completedActivities / totalActivities) * 100;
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
      label: "Challenges Completed",
      value: `${completedChallenges.length}/${totalChallenges}`,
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
                <h1 className="text-xl font-heading font-bold">Fail Forward™</h1>
                <p className="text-sm text-muted-foreground">Learn by Failing</p>
              </div>
            </div>
            
      <UserProfile 
        isAuthenticated={!!user}
        onSignIn={() => navigate('/auth')}
        onSignOut={signOut}
      />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-heading font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Fail Forward™ – Entrepreneurial Thinking for the Real World
            </h2>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              A hands-on, challenge-based course that teaches students how to embrace failure, take risks, and think like entrepreneurs.
            </p>
            
            {user && (
              <>
                <div className="max-w-3xl mx-auto mb-8">
                  <GettingStartedSection />
                </div>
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
              </>
            )}
          </div>
        </div>

        {/* Main Content */}
        {user || isSharedView ? (
          <>
            {isSharedView ? (
              // Direct render for shared portfolios - no tabs needed
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold mb-4">Student Portfolio</h2>
                  <p className="text-muted-foreground">
                    View this student's completed challenges and achievements
                  </p>
                </div>
                <StudentPortfolio sharedPortfolioToken={sharedPortfolioToken} />
              </div>
            ) : (
              // Normal tabs for logged-in users
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className={`grid w-full ${
                  userRole === 'teacher' || userRole === 'admin' 
                    ? 'grid-cols-3 max-w-lg' 
                    : 'grid-cols-3 max-w-lg'
                } mx-auto mb-8`}>
                  <TabsTrigger value="lessons" className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Lessons
                  </TabsTrigger>
                  <TabsTrigger value="challenges" className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    Challenges
                  </TabsTrigger>
                  <TabsTrigger value="portfolio" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Portfolio
                  </TabsTrigger>
                  {(userRole === 'teacher' || userRole === 'admin') && (
                    <TabsTrigger value="teacher" className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Teacher
                    </TabsTrigger>
                  )}
                </TabsList>

                <TabsContent value="lessons" className="space-y-8">
                  <MiniLessonsSection onViewChallenges={() => setActiveTab("challenges")} />
                </TabsContent>

                <TabsContent value="challenges" className="space-y-8">
                  <ChallengesSection />
                </TabsContent>

                <TabsContent value="portfolio" className="space-y-8">
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-4">Your Portfolio</h2>
                    <p className="text-muted-foreground">
                      Showcase your completed challenges and achievements
                    </p>
                  </div>
                  <div className="max-w-2xl mx-auto mb-8">
                    <EvidenceTracker />
                  </div>
                  <StudentPortfolio sharedPortfolioToken={sharedPortfolioToken} />
                </TabsContent>

                {(userRole === 'teacher' || userRole === 'admin') && (
                  <TabsContent value="teacher" className="space-y-8">
                    <SimplifiedTeacherDashboard />
                  </TabsContent>
                )}
              </Tabs>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <Zap className="h-16 w-16 mx-auto mb-6 text-primary" />
              <h3 className="text-2xl font-bold mb-4">Ready to Start Failing Forward?</h3>
              <p className="text-muted-foreground mb-8">
                Sign in to access lessons, challenges, and build your entrepreneurial portfolio.
              </p>
              <Button onClick={() => navigate('/auth')} size="lg" className="gap-2">
                <Heart className="h-4 w-4" />
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
              <div className="mt-4 space-y-2">
                <Button variant="outline" size="lg" onClick={() => navigate('/demo')}>Explore Sample Student</Button>
                <p className="text-sm text-muted-foreground">See completed lessons and sample submissions. No sign-in needed.</p>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Celebration Modal */}
      <CelebrationModal
        isOpen={showCelebration}
        onClose={handleCloseCelebration}
        title="Challenge Completed!"
        description="You've successfully completed another challenge. Keep failing forward!"
        challengeId={lastCompletedChallenge || undefined}
      />

      {/* Welcome Modal for first-time users */}
      {user && onboardingChecked && (
        <WelcomeModal
          open={showWelcomeModal}
          onComplete={handleCompleteOnboarding}
        />
      )}
    </div>
  );
};

export default Index;
