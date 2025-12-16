import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Target, 
  Settings, 
  LogOut, 
  Star,
  Flame,
  Award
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
  const totalCompletions = completedChallenges + completedLessons;
  
  // Calculate level (1 level per 5 completions)
  const level = Math.floor(totalCompletions / 5) + 1;
  const xp = totalCompletions * 100;
  const xpToNextLevel = level * 500;
  const xpProgress = Math.min((xp / xpToNextLevel) * 100, 100);
  
  // Calculate badges (1 badge per 3 completions)
  const badges = Math.floor(totalCompletions / 3);
  
  // Get display name and email
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'User';
  const displayEmail = user?.email || '';
  const initials = displayName.charAt(0).toUpperCase();

  // Calculate completion rate (assuming 20 total challenges as a baseline)
  const totalChallenges = 20;
  const completionRate = Math.min((completedChallenges / totalChallenges) * 100, 100);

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
        <DropdownMenuContent className="w-80 p-4" align="end">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold">{displayName}</h4>
                <p className="text-sm text-muted-foreground">{displayEmail}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-warning" />
                  <span className="text-sm font-medium">Level {level}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {xp}/{xpToNextLevel} XP
                </span>
              </div>
              <Progress value={xpProgress} className="h-2" />
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{completedChallenges}</div>
                <div className="text-xs text-muted-foreground">Completed</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-warning">{badges}</div>
                <div className="text-xs text-muted-foreground">Badges</div>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center">
              <Flame className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">{completedLessons} lessons completed</span>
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
            className="cursor-pointer text-red-600"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {isSigningOut ? "Signing Out..." : "Sign Out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {showFullProfile && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Profile</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFullProfile(false)}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="challenges">Challenges</TabsTrigger>
                  <TabsTrigger value="badges">Badges</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-4">
                  <div className="text-center space-y-4">
                    <Avatar className="h-20 w-20 mx-auto">
                      <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-xl font-semibold">{displayName}</h3>
                      <p className="text-muted-foreground">{displayEmail}</p>
                      <Badge variant="secondary" className="mt-2">
                        Level {level}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <Card className="p-4">
                        <Trophy className="h-8 w-8 mx-auto mb-2 text-warning" />
                        <div className="text-2xl font-bold">{completedChallenges}</div>
                        <div className="text-sm text-muted-foreground">Challenges</div>
                      </Card>
                      <Card className="p-4">
                        <Award className="h-8 w-8 mx-auto mb-2 text-primary" />
                        <div className="text-2xl font-bold">{badges}</div>
                        <div className="text-sm text-muted-foreground">Badges</div>
                      </Card>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Challenge Completion</span>
                        <span>{completionRate.toFixed(0)}%</span>
                      </div>
                      <Progress value={completionRate} />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="challenges">
                  <div className="text-center py-8">
                    <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Challenge History</h3>
                    <p className="text-muted-foreground">
                      Your completed challenges will appear here
                    </p>
                  </div>
                </TabsContent>
                
                <TabsContent value="badges">
                  <div className="text-center py-8">
                    <Award className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Badge Collection</h3>
                    <p className="text-muted-foreground">
                      Your earned badges will appear here
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};
