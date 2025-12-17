import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  User, 
  Trophy, 
  Settings, 
  LogOut, 
  BookOpen,
  CheckCircle2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useOptimizedUserData } from "@/hooks/useOptimizedUserData";
import { supabase } from "@/integrations/supabase/client";

interface UserProfileProps {
  isAuthenticated: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

// Real totals based on the app's actual content
const TOTAL_CHALLENGES = 20;
const TOTAL_LESSONS = 4;

export const UserProfile = ({ isAuthenticated, onSignIn, onSignOut }: UserProfileProps) => {
  const [showFullProfile, setShowFullProfile] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const { completedChallenges: completedChallengesData, completedLessons: completedLessonsData } = useOptimizedUserData();

  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;
      
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      
      if (profileData) {
        setProfile(profileData);
      }
    };

    fetchProfile();
  }, [user?.id]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      console.log('🔒 UserProfile: Starting sign-out process...');
      await onSignOut();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      });
      console.log('🔒 UserProfile: Sign-out completed successfully');
    } catch (error) {
      console.error('🔒 UserProfile: Sign-out error:', error);
      toast({
        variant: "destructive",
        title: "Sign-out failed",
        description: "There was an error signing you out. Please try again.",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Button onClick={onSignIn} className="shrink-0">
        Sign In
      </Button>
    );
  }

  // Calculate real stats from user data
  const completedChallenges = completedChallengesData?.length || 0;
  const completedLessons = completedLessonsData?.length || 0;
  
  // Calculate real progress percentages
  const challengeProgress = Math.min((completedChallenges / TOTAL_CHALLENGES) * 100, 100);
  const lessonProgress = Math.min((completedLessons / TOTAL_LESSONS) * 100, 100);
  const overallProgress = Math.min(((completedChallenges + completedLessons) / (TOTAL_CHALLENGES + TOTAL_LESSONS)) * 100, 100);
  
  // Get display name
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'User';
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full">
            <Avatar className="h-10 w-10">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-72 p-4" align="end">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold">{displayName}</h4>
                <p className="text-sm text-muted-foreground">{Math.round(overallProgress)}% complete</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-primary" />
                    <span>Challenges</span>
                  </div>
                  <span className="text-muted-foreground">{completedChallenges}/{TOTAL_CHALLENGES}</span>
                </div>
                <Progress value={challengeProgress} className="h-2" />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <span>Lessons</span>
                  </div>
                  <span className="text-muted-foreground">{completedLessons}/{TOTAL_LESSONS}</span>
                </div>
                <Progress value={lessonProgress} className="h-2" />
              </div>
            </div>
          </div>

          <DropdownMenuSeparator className="my-4" />
          
          <DropdownMenuItem 
            onClick={() => setShowFullProfile(true)}
            className="cursor-pointer"
          >
            <User className="mr-2 h-4 w-4" />
            View Full Profile
          </DropdownMenuItem>
          
          <DropdownMenuItem className="cursor-pointer">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem 
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="cursor-pointer text-destructive"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {isSigningOut ? "Signing Out..." : "Sign Out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {showFullProfile && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 pt-20">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Your Progress</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFullProfile(false)}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-xl">{initials}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{displayName}</h3>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-sm">{Math.round(overallProgress)}% overall completion</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-primary" />
                      <span className="font-medium">Challenges</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{completedChallenges} of {TOTAL_CHALLENGES}</span>
                  </div>
                  <Progress value={challengeProgress} className="h-3" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      <span className="font-medium">Lessons</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{completedLessons} of {TOTAL_LESSONS}</span>
                  </div>
                  <Progress value={lessonProgress} className="h-3" />
                </div>
              </div>

              {overallProgress >= 100 && (
                <div className="text-center p-4 bg-primary/10 rounded-lg">
                  <p className="font-medium text-primary">🎉 Congratulations!</p>
                  <p className="text-sm text-muted-foreground">You've completed all challenges and lessons!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};
