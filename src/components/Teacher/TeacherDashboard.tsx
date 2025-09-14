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
import { supabase } from '@/integrations/supabase/client';
import { useTeacherFeedback } from "@/hooks/useTeacherFeedback";
import { Users, Trophy, BookOpen, Star, MessageSquare, GraduationCap, School, ClipboardList } from "lucide-react";
import { ClassManagement } from "@/components/Classes/ClassManagement";
import { AssignmentManagement } from "@/components/Assignments/AssignmentManagement";
import { formatDistanceToNow } from "date-fns";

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
    email?: string;
  };
}

export const TeacherDashboard = () => {
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<StudentSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedbackModal, setFeedbackModal] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    grade: '',
    comments: '',
    isPrivate: false
  });
  
  const { addFeedback } = useTeacherFeedback();

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      // Fetch challenge submissions with user profiles
      const { data: challengeData, error: challengeError } = await supabase
        .from('challenge_completions')
        .select('*')
        .order('completed_at', { ascending: false });

      if (challengeError) throw challengeError;

      // Fetch lesson completions
      const { data: lessonData, error: lessonError } = await supabase
        .from('lesson_completions')
        .select('*')
        .order('completed_at', { ascending: false });

      if (lessonError) throw lessonError;

      // Fetch portfolios
      const { data: portfolioData, error: portfolioError } = await supabase
        .from('portfolios')
        .select('*')
        .order('created_at', { ascending: false });

      if (portfolioError) throw portfolioError;

      // Get user profiles for all user IDs
      const allUserIds = [
        ...(challengeData || []).map(item => item.user_id),
        ...(lessonData || []).map(item => item.user_id),
        ...(portfolioData || []).map(item => item.user_id)
      ];
      
      const uniqueUserIds = [...new Set(allUserIds)];
      
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', uniqueUserIds);

      const profilesMap = (profilesData || []).reduce((acc, profile) => {
        acc[profile.id] = profile;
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

      setSubmissions(allSubmissions);
      setPortfolios(portfoliosWithProfiles);
    } catch (error) {
      console.error('Error fetching student data:', error);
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

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading student data...</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center gap-2 mb-6">
          <GraduationCap className="h-6 w-6" />
          <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
        </div>

        <Tabs defaultValue="classes" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="classes">Classes</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="portfolios">Portfolios</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="classes" className="space-y-4">
            <ClassManagement />
          </TabsContent>

          <TabsContent value="assignments" className="space-y-4">
            <AssignmentManagement />
          </TabsContent>

          <TabsContent value="submissions" className="space-y-4">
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
                          Student: {submission.profiles?.full_name || submission.profiles?.email || 'Unknown'}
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Total Submissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{submissions.length}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Active Students</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Set(submissions.map(s => s.user_id)).size}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Portfolio Items</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{portfolios.length}</div>
                </CardContent>
              </Card>
            </div>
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
                  Student: {selectedSubmission.profiles?.full_name || selectedSubmission.profiles?.email || 'Unknown'}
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