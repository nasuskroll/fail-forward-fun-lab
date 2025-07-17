import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Rocket, Trophy, Users, Target, Zap, Heart } from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import { AchievementBadge } from "@/components/AchievementBadge";
import heroImage from "@/assets/hero-image.jpg";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center space-y-6 mb-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Rocket className="h-8 w-8 text-primary" />
            <h1 className="text-hero font-heading">Fail Forward</h1>
          </div>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Learn entrepreneurship through bold action, creative failure, and meaningful reflection.
          </p>

          {/* Hero Image */}
          <div className="relative max-w-4xl mx-auto my-8">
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
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="xl" className="hover-lift">
              Start Your Journey
            </Button>
            <Button variant="outline" size="xl" className="hover-lift">
              View Challenges
            </Button>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="mb-16">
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
                      <span className="text-sm font-medium">3/20</span>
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
                      <span className="text-sm font-medium">5</span>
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
                    <p className="text-sm font-medium">3 Earned</p>
                    <p className="text-xs text-muted-foreground">Keep going!</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Overall Progress</h3>
              <span className="text-sm text-muted-foreground">18% Complete</span>
            </div>
            <Progress value={18} className="h-2" />
            <p className="text-sm text-muted-foreground mt-2">
              You're just getting started! Keep pushing forward and remember - every failure is learning.
            </p>
          </div>
        </div>

        {/* Challenge Categories */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-heading font-bold mb-2">Challenge Categories</h2>
            <p className="text-muted-foreground">Choose your path to entrepreneurial growth</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="card-challenge hover-lift">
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
                  <Badge className="badge-earned">1 Complete</Badge>
                  <Badge className="badge-locked">3 Remaining</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="card-challenge hover-lift">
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
                  <Badge className="badge-earned">2 Complete</Badge>
                  <Badge className="badge-locked">3 Remaining</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="card-challenge hover-lift">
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
                  <Badge className="badge-locked">0 Complete</Badge>
                  <Badge className="badge-locked">3 Remaining</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="card-challenge hover-lift">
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
                  <Badge className="badge-locked">0 Complete</Badge>
                  <Badge className="badge-locked">3 Remaining</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mb-16">
          <h2 className="text-2xl font-heading font-bold mb-6">Recent Activity</h2>
          
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border/50">
              <div className="p-2 rounded-full bg-success/20">
                <Trophy className="h-5 w-5 text-success" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Completed "Turn $20 into $200" challenge</p>
                <p className="text-sm text-muted-foreground">2 days ago • Sales & ROI</p>
              </div>
              <Badge className="badge-earned">+50 XP</Badge>
            </div>
            
            <div className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border/50">
              <div className="p-2 rounded-full bg-primary/20">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Started "Create viral challenge" task</p>
                <p className="text-sm text-muted-foreground">1 week ago • Social Media</p>
              </div>
              <Badge variant="outline">In Progress</Badge>
            </div>
          </div>
        </div>

        {/* Encouragement Section */}
        <div className="text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-8 border border-primary/20">
          <h2 className="text-celebration font-heading text-2xl mb-4">
            🚀 Ready to Fail Forward?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Remember: Every successful entrepreneur has failed more times than most people have tried. 
            Your willingness to experiment, reflect, and grow is what matters most.
          </p>
          <Button variant="celebration" size="xl" className="hover-lift">
            Continue Your Journey
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
