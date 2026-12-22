import { challengeCategories } from "@/lib/courseCatalog";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useChallengeProgress } from "@/hooks/useChallengeProgress";
import { ChallengeSubmissionModal } from "@/components/Challenges/ChallengeSubmissionModal";
import { ChallengePeerGallery } from "@/components/Challenges/ChallengePeerGallery";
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
  Cog,
  Upload,
  Camera,
  Video,
  FileText,
  Share2,
  CheckCircle2
} from "lucide-react";

// Shared with the protected student sample.


const reflectionQuestions = [
  "What did you expect to happen, and what actually happened?",
  "What did you learn from your mistakes or missteps?",
  "What part of the challenge pushed you out of your comfort zone?",
  "How did your plan change as the challenge went on?",
  "What would you do differently next time — or not at all?",
  "How did others react to your idea or approach?",
  "What real-world skill did this challenge help you practice?",
  "What surprised you most — about people, or yourself?",
  "How did failure help you grow in this challenge?",
  "What personal insight did you gain from this experience?"
];

export const ChallengesSection = () => {
  const { user } = useAuth();
  const { isChallengeComplete, completedChallenges } = useChallengeProgress();
  const navigate = useNavigate();
  const { completedLessons, loading } = useLessonProgress();
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [peerGalleryOpen, setPeerGalleryOpen] = useState(false);
  
  // Calculate completion stats per category
  const getCategoryStats = (categoryKey: string) => {
    const category = challengeCategories[categoryKey as keyof typeof challengeCategories];
    const completedCount = category.challenges.filter(challenge => 
      isChallengeComplete(challenge.id)
    ).length;
    return {
      total: category.challenges.length,
      completed: completedCount,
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
  const totalCompleted = categoryStats.reduce((acc, stat) => acc + stat.completed, 0);
  const totalRequired = categoryStats.reduce((acc, stat) => acc + stat.required, 0) + 5; // +5 for free choice
  
  // Calculate free choice progress (challenges completed beyond category requirements)
  const categoryMinimumsMet = categoryStats.reduce((sum, stat) => sum + Math.min(stat.completed, stat.required), 0);
  const freeChoiceCompleted = Math.max(0, completedChallenges.length - categoryMinimumsMet);

  const getChallengeCategory = (challengeId: number) => {
    for (const [categoryKey, category] of Object.entries(challengeCategories)) {
      if (category.challenges.some(challenge => challenge.id === challengeId)) {
        return categoryKey;
      }
    }
    return 'unknown';
  };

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
          Choose challenges to complete from each category, then explore additional challenges freely. You need to complete a minimum from each category, then 5 of your choice.
        </p>
        
         {/* Overall Progress */}
         <div className="bg-card rounded-lg p-6 border border-border/50 max-w-md mx-auto">
           <div className="flex items-center justify-between mb-4">
             <h3 className="text-lg font-semibold">Total Progress</h3>
             <div className="flex items-center gap-2">
               <span className="text-2xl font-bold text-primary">{completedChallenges.length}/20</span>
               {completedChallenges.length >= 20 && (
                 <Badge variant="secondary" className="text-xs">
                   ✓ Complete
                 </Badge>
               )}
             </div>
           </div>
           <Progress value={(completedChallenges.length / 20) * 100} className="h-3 mb-2" />
           <p className="text-sm text-muted-foreground">
             {completedChallenges.length} of 20 challenges completed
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
                 <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm">{stat.category.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {stat.completed}/{stat.required}
                    </p>
                  </div>
                  {stat.completed >= stat.required && (
                    <Badge variant="secondary" className="text-xs ml-2 flex-shrink-0">
                      ✓ Complete
                    </Badge>
                  )}
               </div>
               <Progress value={(stat.completed / stat.required) * 100} className="h-2" />
             </div>
          );
        })}
        
        {/* Free Choice Progress */}
        <div className="bg-card rounded-lg p-4 border border-border/50 md:col-span-2">
           <div className="flex items-center gap-3 mb-3">
             <div className="p-2 rounded-full bg-primary/20">
               <Target className="h-5 w-5 text-primary" />
             </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm">Free Choice</h4>
                <p className="text-xs text-muted-foreground">
                  {freeChoiceCompleted}/5
                </p>
              </div>
              {freeChoiceCompleted >= 5 && (
                <Badge variant="secondary" className="text-xs ml-2 flex-shrink-0">
                  ✓ Complete
                </Badge>
              )}
          </div>
          <Progress value={(freeChoiceCompleted / 5) * 100} className="h-2" />
        </div>
      </div>

      {/* Challenge Categories */}
      {categoryStats.map((stat) => {
        const IconComponent = stat.category.icon;
        
        return (
          <div key={stat.key} className="space-y-4">
            {/* Category Header */}
            <div className="flex items-center gap-4 relative">
              <div className={`p-3 rounded-full bg-${stat.category.color}/20`}>
                <IconComponent className={`h-6 w-6 text-${stat.category.color}`} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-heading font-bold">{stat.category.title}</h3>
                <p className="text-muted-foreground text-sm">{stat.category.description}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Complete {stat.required} challenge{stat.required > 1 ? 's' : ''} from this category
                </p>
              </div>
              
              {/* Category Completion Indicator */}
              {stat.completed >= stat.required && (
                <Badge variant="secondary" className="text-xs">
                  ✓ Complete
                </Badge>
              )}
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
                    
                    {!locked && isChallengeComplete(challenge.id) && (
                      <div className="absolute top-3 right-3">
                        <Badge variant="secondary" className="text-xs">
                          ✓ Complete
                        </Badge>
                      </div>
                    )}

                    <CardHeader className="pb-3">
                      <div className="flex items-start gap-3 pr-20">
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
                        <div className="flex-1 min-w-0">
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
                        <div className="flex gap-2">
                          <Button 
                            className={`flex-1 ${isChallengeComplete(challenge.id) ? 'bg-green-600 hover:bg-green-700 text-white border-green-600' : ''}`}
                            variant={locked ? "outline" : isChallengeComplete(challenge.id) ? "secondary" : "default"}
                            disabled={locked}
                            size="sm"
                            onClick={() => !locked && setSelectedChallenge(challenge)}
                          >
                            {locked ? (
                              <>
                                <Lock className="h-3 w-3 mr-2" />
                                Complete Lessons
                              </>
                            ) : isChallengeComplete(challenge.id) ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 mr-2" />
                                View Details
                              </>
                            ) : (
                              <>
                                <Play className="h-3 w-3 mr-2" />
                                Start Challenge
                              </>
                            )}
                          </Button>
                          {!locked && isChallengeComplete(challenge.id) && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedChallenge(challenge);
                                setPeerGalleryOpen(true);
                              }}
                            >
                              <Users className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}


      {/* Challenge Detail Modal */}
      <Dialog open={!!selectedChallenge} onOpenChange={() => setSelectedChallenge(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedChallenge && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <selectedChallenge.icon className={`h-6 w-6 text-${selectedChallenge.color}`} />
                  {selectedChallenge.title}
                </DialogTitle>
                <div className="flex items-center gap-3 mt-2">
                  <Badge className={getDifficultyColor(selectedChallenge.difficulty)}>
                    {selectedChallenge.difficulty}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{selectedChallenge.duration}</span>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6">
                {/* Skills */}
                <div>
                  <h4 className="font-semibold mb-2">Skills You'll Practice:</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedChallenge.skills.map((skill: string, index: number) => (
                      <Badge key={index} variant="outline">{skill}</Badge>
                    ))}
                  </div>
                </div>

                {/* Mission */}
                <div>
                  <h4 className="font-semibold mb-2">Mission:</h4>
                  <p className="text-muted-foreground">{selectedChallenge.mission || selectedChallenge.description}</p>
                </div>

                {/* Why */}
                {selectedChallenge.why && (
                  <div>
                    <h4 className="font-semibold mb-2">Why:</h4>
                    <p className="text-muted-foreground">{selectedChallenge.why}</p>
                  </div>
                )}

                {/* Document */}
                {selectedChallenge.document && (
                  <div>
                    <h4 className="font-semibold mb-2">Document:</h4>
                    <p className="text-muted-foreground">{selectedChallenge.document}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  {isChallengeComplete(selectedChallenge.id) ? (
                    <Button 
                      className="flex-1"
                      onClick={() => {
                        setSelectedChallenge(null);
                        // Navigate to portfolio tab with URL parameter
                        window.location.href = '/?tab=portfolio';
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      View Portfolio & Peers
                    </Button>
                  ) : (
                    <Button 
                      className="flex-1"
                      onClick={() => setSubmissionModalOpen(true)}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Submit Challenge
                    </Button>
                  )}
                  <Button 
                    variant="outline"
                    onClick={() => setSelectedChallenge(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Challenge Submission Modal */}
      {selectedChallenge && (
        <ChallengeSubmissionModal
          challenge={{
            ...selectedChallenge,
            category: getChallengeCategory(selectedChallenge.id)
          }}
          open={submissionModalOpen}
          onOpenChange={setSubmissionModalOpen}
          onComplete={() => {
            setSelectedChallenge(null);
          }}
        />
      )}

      {/* Peer Gallery Modal */}
      {selectedChallenge && (
        <ChallengePeerGallery
          challenge={selectedChallenge}
          open={peerGalleryOpen}
          onOpenChange={setPeerGalleryOpen}
        />
      )}
    </div>
  );
};