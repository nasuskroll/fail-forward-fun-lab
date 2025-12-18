import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from '@/integrations/supabase/client';
import { useTeacherFeedback } from "@/hooks/useTeacherFeedback";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { 
  Users, 
  Trophy, 
  BookOpen, 
  Star, 
  MessageSquare, 
  GraduationCap, 
  Inbox,
  Share2,
  Eye,
  TrendingUp,
  Clock
} from "lucide-react";

interface StudentSubmission {
  id: string;
  user_id: string;
  challenge_id?: number;
  lesson_id?: number;
  submission_text?: string;
  submission_images?: string[];
  reflection?: string;
  completed_at: string;
  profiles?: {
    full_name?: string;
    username?: string;
  };
}

interface SharedPortfolio {
  id: string;
  portfolio_id: string;
  user_id: string;
  share_token: string;
  view_count: number;
  created_at: string;
  teacher_collection?: string;
  notes?: string;
  portfolio?: {
    title: string;
    description?: string;
    image_url?: string;
    category: string;
    user_id: string;
  };
  profiles?: {
    full_name?: string;
    username?: string;
  };
}

export const SimplifiedTeacherDashboard = () => {
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [sharedPortfolios, setSharedPortfolios] = useState<SharedPortfolio[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<StudentSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [showAllShares, setShowAllShares] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    grade: '',
    comments: '',
    isPrivate: false
  });
  
  const { addFeedback } = useTeacherFeedback();
  const { toast } = useToast();

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      // Fetch challenge submissions
      const { data: challengeData, error: challengeError } = await supabase
        .from('challenge_completions')
        .select('*')
        .order('completed_at', { ascending: false })
        .limit(20);

      if (challengeError) throw challengeError;

      // Fetch lesson completions
      const { data: lessonData, error: lessonError } = await supabase
        .from('lesson_completions')
        .select('*')
        .order('completed_at', { ascending: false })
        .limit(20);

      if (lessonError) throw lessonError;

      // Fetch portfolios
      const { data: portfolioData, error: portfolioError } = await supabase
        .from('portfolios')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (portfolioError) throw portfolioError;

      // Fetch shared portfolios for teacher inbox
      const { data: sharedData, error: sharedError } = await supabase
        .from('portfolio_shares')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (sharedError) throw sharedError;

      // Get user profiles for all user IDs
      const allUserIds = [
        ...(challengeData || []).map(item => item.user_id),
        ...(lessonData || []).map(item => item.user_id),
        ...(portfolioData || []).map(item => item.user_id),
        ...(sharedData || []).map(item => item.user_id)
      ];
      
      const uniqueUserIds = [...new Set(allUserIds)];
      
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, full_name, username')
        .in('id', uniqueUserIds);

      const profilesMap = (profilesData || []).reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {} as Record<string, any>);

      // Get portfolio details for shared portfolios
      const portfolioIds = (sharedData || []).map(share => share.portfolio_id);
      const { data: portfolioDetails } = await supabase
        .from('portfolios')
        .select('id, title, description, image_url, category, user_id')
        .in('id', portfolioIds);

      const portfolioDetailsMap = (portfolioDetails || []).reduce((acc, portfolio) => {
        acc[portfolio.id] = portfolio;
        return acc;
      }, {} as Record<string, any>);

      // Combine submissions with profile data
      const allSubmissions = [
        ...(challengeData || []).map(item => ({ 
          ...item, 
          type: 'challenge',
          profiles: profilesMap[item.user_id] || {}
        })),
        ...(lessonData || []).map(item => ({ 
          ...item, 
          type: 'lesson',
          profiles: profilesMap[item.user_id] || {}
        }))
      ].sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());

      // Add profile data to portfolios
      const portfoliosWithProfiles = (portfolioData || []).map(item => ({
        ...item,
        profiles: profilesMap[item.user_id] || {}
      }));

      // Add portfolio and profile data to shared portfolios
      const sharedPortfoliosWithData = (sharedData || []).map(item => ({
        ...item,
        portfolio: portfolioDetailsMap[item.portfolio_id] || {},
        profiles: profilesMap[item.user_id] || {}
      }));

      setSubmissions(allSubmissions);
      setPortfolios(portfoliosWithProfiles);
      setSharedPortfolios(sharedPortfoliosWithData);
    } catch (error) {
      console.error('Error fetching student data:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load student data. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGiveFeedback = async () => {
    if (!selectedSubmission) return;

    const grade = feedbackForm.grade ? parseInt(feedbackForm.grade) : undefined;
    
    const success = await addFeedback(
      selectedSubmission.user_id,
      grade,
      feedbackForm.comments,
      selectedSubmission.challenge_id ? selectedSubmission.id : undefined,
      selectedSubmission.lesson_id ? selectedSubmission.id : undefined,
      undefined,
      feedbackForm.isPrivate
    );

    if (success) {
      setFeedbackModal(false);
      setFeedbackForm({ grade: '', comments: '', isPrivate: false });
      setSelectedSubmission(null);
      toast({
        title: "Feedback Sent",
        description: "Your feedback has been sent to the student.",
      });
    }
  };

  const getSubmissionTitle = (submission: StudentSubmission) => {
    if (submission.challenge_id) {
      return `Challenge ${submission.challenge_id}`;
    } else if (submission.lesson_id) {
      return `Lesson ${submission.lesson_id}`;
    }
    return 'Unknown Submission';
  };

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const copyShareUrl = (shareToken: string) => {
    const url = `${window.location.origin}/?portfolio=${shareToken}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link Copied",
      description: "Portfolio link copied to clipboard.",
    });
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading teacher dashboard...</p>
      </div>
    );
  }

  const stats = [
    {
      icon: Users,
      label: "Active Students",
      value: new Set(submissions.map(s => s.user_id)).size,
      color: "text-primary"
    },
    {
      icon: Inbox,
      label: "Recent Submissions",
      value: submissions.length,
      color: "text-warning"
    },
    {
      icon: Share2,
      label: "Shared Portfolios",
      value: sharedPortfolios.length,
      color: "text-success"
    },
    {
      icon: Star,
      label: "Portfolio Items",
      value: portfolios.length,
      color: "text-secondary"
    }
  ];

  // Filter shared portfolios based on teacher email
  const getFilteredPortfolios = () => {
    if (showAllShares) {
      return sharedPortfolios;
    }
    
    // Get current teacher email
    const teacherEmail = supabase.auth.getUser().then(({ data }) => data.user?.email);
    
    return sharedPortfolios.filter(share => 
      !share.teacher_collection || 
      share.teacher_collection.toLowerCase().includes(teacherEmail.toString().toLowerCase())
    );
  };

  const filteredPortfolios = getFilteredPortfolios();

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-6">
          <GraduationCap className="h-6 w-6" />
          <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-4 text-center">
                <stat.icon className={`h-6 w-6 mx-auto mb-2 ${stat.color}`} />
                <div className="text-2xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="inbox" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="inbox">Portfolio Inbox</TabsTrigger>
            <TabsTrigger value="submissions">Recent Submissions</TabsTrigger>
            <TabsTrigger value="portfolios">All Portfolios</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="inbox" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Shared Portfolio Inbox</h2>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{filteredPortfolios.length} portfolios</Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllShares(!showAllShares)}
                >
                  {showAllShares ? 'My Inbox' : 'View All'}
                </Button>
              </div>
            </div>
            
            <div className="grid gap-4">
              {filteredPortfolios.map((share) => (
                <Card key={share.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <Avatar>
                        <AvatarFallback>
                          {getInitials(share.profiles?.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{share.portfolio?.title || 'Untitled Portfolio'}</h3>
                          <Badge variant="outline">{share.portfolio?.category}</Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">
                          From: {share.profiles?.full_name || share.profiles?.username || 'Anonymous Student'}
                        </p>
                        
                        {share.teacher_collection && (
                          <p className="text-xs text-primary mb-2">
                            Shared with: {share.teacher_collection}
                          </p>
                        )}
                        
                        {share.notes && (
                          <p className="text-sm italic mb-2 p-2 bg-muted rounded">
                            "{share.notes}"
                          </p>
                        )}
                        
                        {share.portfolio?.description && (
                          <p className="text-sm line-clamp-2 mb-2">{share.portfolio.description}</p>
                        )}
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Shared {formatDistanceToNow(new Date(share.created_at), { addSuffix: true })}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {share.view_count} views
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyShareUrl(share.share_token)}
                        >
                          <Share2 className="h-4 w-4 mr-1" />
                          Copy Link
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => window.open(`/?portfolio=${share.share_token}`, '_blank')}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {filteredPortfolios.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Inbox className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">
                      {showAllShares ? 'No Shared Portfolios Yet' : 'No Portfolios Shared With You'}
                    </h3>
                    <p className="text-muted-foreground">
                      {showAllShares 
                        ? "Students haven't shared any portfolios yet. When they do, they'll appear here."
                        : "No students have shared portfolios with your email yet. Toggle 'View All' to see all shares."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="submissions" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Recent Student Submissions</h2>
              <Badge variant="secondary">{submissions.length} submissions</Badge>
            </div>
            
            <div className="grid gap-4">
              {submissions.map((submission) => (
                <Card key={submission.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {submission.challenge_id ? (
                            <Trophy className="h-4 w-4 text-success" />
                          ) : (
                            <BookOpen className="h-4 w-4 text-primary" />
                          )}
                          <span className="font-medium">{getSubmissionTitle(submission)}</span>
                          <Badge variant={submission.challenge_id ? "default" : "secondary"}>
                            {submission.challenge_id ? "Challenge" : "Lesson"}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-2">
                          Student: {submission.profiles?.full_name || submission.profiles?.username || 'Anonymous Student'}
                        </p>
                        
                        {submission.submission_text && (
                          <p className="text-sm line-clamp-2 mb-2">
                            {submission.submission_text}
                          </p>
                        )}
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>
                            Submitted {formatDistanceToNow(new Date(submission.completed_at), { addSuffix: true })}
                          </span>
                          {submission.submission_images && submission.submission_images.length > 0 && (
                            <span>{submission.submission_images.length} attachments</span>
                          )}
                        </div>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedSubmission(submission);
                          setFeedbackModal(true);
                        }}
                      >
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Give Feedback
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="portfolios" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Student Portfolio Gallery</h2>
              <Badge variant="secondary">{portfolios.length} portfolios</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolios.map((portfolio) => (
                <Card key={portfolio.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{portfolio.category}</Badge>
                      {portfolio.is_featured && (
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      )}
                    </div>
                    <CardTitle className="text-lg">{portfolio.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      By: {portfolio.profiles?.full_name || portfolio.profiles?.email || 'Unknown'}
                    </p>
                  </CardHeader>
                  
                  <CardContent>
                    {portfolio.description && (
                      <p className="text-sm mb-3 line-clamp-2">{portfolio.description}</p>
                    )}
                    
                    {portfolio.image_url && (
                      <img 
                        src={portfolio.image_url} 
                        alt={portfolio.title}
                        className="w-full h-32 object-cover rounded border mb-3"
                      />
                    )}
                    
                    <div className="text-xs text-muted-foreground">
                      Created {formatDistanceToNow(new Date(portfolio.created_at), { addSuffix: true })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Total Submissions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{submissions.length}</div>
                  <p className="text-xs text-muted-foreground">All time</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Active Students
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Set(submissions.map(s => s.user_id)).size}
                  </div>
                  <p className="text-xs text-muted-foreground">Unique students</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Share2 className="h-4 w-4" />
                    Portfolio Shares
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{sharedPortfolios.length}</div>
                  <p className="text-xs text-muted-foreground">Total shares</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Total Views
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {sharedPortfolios.reduce((total, share) => total + share.view_count, 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">Portfolio views</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Challenge Submissions</span>
                    <Badge variant="secondary">
                      {submissions.filter(s => s.challenge_id).length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Lesson Completions</span>
                    <Badge variant="secondary">
                      {submissions.filter(s => s.lesson_id).length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Portfolio Items Created</span>
                    <Badge variant="secondary">
                      {portfolios.length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Feedback Modal */}
      <Dialog open={feedbackModal} onOpenChange={setFeedbackModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Give Feedback</DialogTitle>
          </DialogHeader>

          {selectedSubmission && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded">
                <h4 className="font-medium mb-2">{getSubmissionTitle(selectedSubmission)}</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Student: {selectedSubmission.profiles?.full_name || selectedSubmission.profiles?.username || 'Anonymous Student'}
                </p>
                {selectedSubmission.submission_text && (
                  <p className="text-sm">{selectedSubmission.submission_text}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="grade">Grade (0-100)</Label>
                  <Input
                    id="grade"
                    type="number"
                    min="0"
                    max="100"
                    value={feedbackForm.grade}
                    onChange={(e) => setFeedbackForm(prev => ({ ...prev, grade: e.target.value }))}
                    placeholder="Optional"
                  />
                </div>
                
                <div>
                  <Label htmlFor="privacy">Privacy</Label>
                  <Select
                    value={feedbackForm.isPrivate ? "private" : "public"}
                    onValueChange={(value) => setFeedbackForm(prev => ({ ...prev, isPrivate: value === "private" }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public feedback</SelectItem>
                      <SelectItem value="private">Private feedback</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="comments">Comments</Label>
                <Textarea
                  id="comments"
                  value={feedbackForm.comments}
                  onChange={(e) => setFeedbackForm(prev => ({ ...prev, comments: e.target.value }))}
                  placeholder="Share your thoughts, suggestions, or praise..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setFeedbackModal(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleGiveFeedback}
                  disabled={!feedbackForm.comments.trim()}
                >
                  Submit Feedback
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};