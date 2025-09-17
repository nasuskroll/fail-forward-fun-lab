import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from '@/integrations/supabase/client';
import { useTeacherFeedback } from "@/hooks/useTeacherFeedback";
import { useToast } from "@/hooks/use-toast";
import { 
  Star, 
  MessageSquare, 
  Save, 
  RotateCcw,
  CheckCircle2,
  Clock,
  Trophy,
  BookOpen
} from "lucide-react";

interface Class {
  id: string;
  name: string;
}

interface Submission {
  id: string;
  user_id: string;
  challenge_id?: number;
  lesson_id?: number;
  submission_text?: string;
  submission_images?: string[];
  reflection?: string;
  completed_at: string;
  type: 'challenge' | 'lesson';
  profiles?: {
    full_name?: string;
    email?: string;
  };
}

interface GradingInterfaceProps {
  selectedClass: Class | null;
}

interface GradingForm {
  grade: string;
  comments: string;
  isPrivate: boolean;
  rubricScores: Record<string, number>;
}

const defaultRubrics = {
  challenge: [
    { id: 'creativity', name: 'Creativity & Innovation', maxScore: 25 },
    { id: 'execution', name: 'Execution Quality', maxScore: 25 },
    { id: 'reflection', name: 'Reflection Depth', maxScore: 25 },
    { id: 'learning', name: 'Learning Demonstration', maxScore: 25 }
  ],
  lesson: [
    { id: 'understanding', name: 'Concept Understanding', maxScore: 30 },
    { id: 'application', name: 'Practical Application', maxScore: 30 },
    { id: 'reflection', name: 'Thoughtful Reflection', maxScore: 40 }
  ]
};

export const GradingInterface = ({ selectedClass }: GradingInterfaceProps) => {
  const { toast } = useToast();
  const { addFeedback } = useTeacherFeedback();
  const [pendingSubmissions, setPendingSubmissions] = useState<Submission[]>([]);
  const [currentSubmission, setCurrentSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [gradingForm, setGradingForm] = useState<GradingForm>({
    grade: '',
    comments: '',
    isPrivate: false,
    rubricScores: {}
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPendingSubmissions();
  }, [selectedClass]);

  useEffect(() => {
    if (currentSubmission) {
      resetGradingForm();
    }
  }, [currentSubmission]);

  const fetchPendingSubmissions = async () => {
    try {
      let studentIds: string[] = [];

      if (selectedClass) {
        const { data: memberData } = await supabase
          .from('class_memberships')
          .select('student_id')
          .eq('class_id', selectedClass.id)
          .eq('status', 'active');
        
        studentIds = memberData?.map(m => m.student_id) || [];
      }

      // Fetch ungraded submissions
      const [challengeData, lessonData] = await Promise.all([
        supabase
          .from('challenge_completions')
          .select('*')
          .in('user_id', studentIds.length > 0 ? studentIds : [])
          .order('completed_at', { ascending: true }),
        
        supabase
          .from('lesson_completions')
          .select('*')
          .in('user_id', studentIds.length > 0 ? studentIds : [])
          .order('completed_at', { ascending: true })
      ]);

      if (challengeData.error) throw challengeData.error;
      if (lessonData.error) throw lessonData.error;

      // Get existing feedback to filter out graded submissions
      const allSubmissionIds = [
        ...(challengeData.data || []).map(s => s.id),
        ...(lessonData.data || []).map(s => s.id)
      ];

      const { data: feedbackData } = await supabase
        .from('teacher_feedback')
        .select('challenge_completion_id, lesson_completion_id')
        .or(`challenge_completion_id.in.(${allSubmissionIds.join(',')}),lesson_completion_id.in.(${allSubmissionIds.join(',')})`);

      const gradedIds = new Set([
        ...(feedbackData || []).map(f => f.challenge_completion_id).filter(Boolean),
        ...(feedbackData || []).map(f => f.lesson_completion_id).filter(Boolean)
      ]);

      // Filter out graded submissions and get profiles
      const ungradedSubmissions = [
        ...(challengeData.data || [])
          .filter(s => !gradedIds.has(s.id))
          .map(s => ({ ...s, type: 'challenge' as const })),
        ...(lessonData.data || [])
          .filter(s => !gradedIds.has(s.id))
          .map(s => ({ ...s, type: 'lesson' as const }))
      ];

      // Get user profiles
      const userIds = ungradedSubmissions.map(s => s.user_id);
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);

      const profilesMap = (profilesData || []).reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {} as Record<string, any>);

      const submissionsWithProfiles = ungradedSubmissions.map(s => ({
        ...s,
        profiles: profilesMap[s.user_id] || {}
      }));

      setPendingSubmissions(submissionsWithProfiles);
      
      // Set first submission as current
      if (submissionsWithProfiles.length > 0 && !currentSubmission) {
        setCurrentSubmission(submissionsWithProfiles[0]);
      }

    } catch (error) {
      console.error('Error fetching pending submissions:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load pending submissions.'
      });
    } finally {
      setLoading(false);
    }
  };

  const resetGradingForm = () => {
    const rubric = currentSubmission?.type === 'challenge' 
      ? defaultRubrics.challenge 
      : defaultRubrics.lesson;
    
    const initialScores = rubric.reduce((acc, criterion) => {
      acc[criterion.id] = 0;
      return acc;
    }, {} as Record<string, number>);

    setGradingForm({
      grade: '',
      comments: '',
      isPrivate: false,
      rubricScores: initialScores
    });
  };

  const calculateTotalScore = () => {
    return Object.values(gradingForm.rubricScores).reduce((sum, score) => sum + score, 0);
  };

  const handleSubmitGrade = async () => {
    if (!currentSubmission) return;

    if (!gradingForm.comments.trim()) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please provide feedback comments.'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const totalScore = gradingForm.grade ? parseInt(gradingForm.grade) : calculateTotalScore();
      
      const success = await addFeedback(
        currentSubmission.user_id,
        totalScore,
        gradingForm.comments,
        currentSubmission.challenge_id ? currentSubmission.id : undefined,
        currentSubmission.lesson_id ? currentSubmission.id : undefined,
        undefined,
        gradingForm.isPrivate
      );

      if (success) {
        toast({
          title: 'Feedback Submitted',
          description: 'Your feedback has been saved successfully.'
        });

        // Move to next submission
        const currentIndex = pendingSubmissions.findIndex(s => s.id === currentSubmission.id);
        const updatedSubmissions = pendingSubmissions.filter(s => s.id !== currentSubmission.id);
        setPendingSubmissions(updatedSubmissions);

        if (updatedSubmissions.length > 0) {
          const nextIndex = Math.min(currentIndex, updatedSubmissions.length - 1);
          setCurrentSubmission(updatedSubmissions[nextIndex]);
        } else {
          setCurrentSubmission(null);
        }
      }
    } catch (error) {
      console.error('Error submitting grade:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRubric = () => {
    return currentSubmission?.type === 'challenge' 
      ? defaultRubrics.challenge 
      : defaultRubrics.lesson;
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading grading interface...</p>
      </div>
    );
  }

  if (pendingSubmissions.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-success" />
          <h3 className="text-lg font-medium mb-2">All Caught Up!</h3>
          <p className="text-muted-foreground">
            No pending submissions to grade at the moment.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Submission Queue */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending ({pendingSubmissions.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {pendingSubmissions.map((submission) => (
            <div
              key={submission.id}
              className={`p-3 rounded border cursor-pointer transition-colors ${
                currentSubmission?.id === submission.id 
                  ? 'bg-primary/10 border-primary' 
                  : 'hover:bg-muted'
              }`}
              onClick={() => setCurrentSubmission(submission)}
            >
              <div className="flex items-center gap-2 mb-1">
                {submission.type === 'challenge' ? (
                  <Trophy className="h-3 w-3 text-warning" />
                ) : (
                  <BookOpen className="h-3 w-3 text-primary" />
                )}
                <span className="text-sm font-medium">
                  {submission.type === 'challenge' 
                    ? `Challenge ${submission.challenge_id}` 
                    : `Lesson ${submission.lesson_id}`
                  }
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {submission.profiles?.full_name || submission.profiles?.email || 'Unknown'}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Grading Interface */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Grade Submission
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentSubmission && (
            <>
              {/* Submission Details */}
              <div className="bg-muted p-4 rounded">
                <div className="flex items-center gap-2 mb-2">
                  {currentSubmission.type === 'challenge' ? (
                    <Trophy className="h-4 w-4 text-warning" />
                  ) : (
                    <BookOpen className="h-4 w-4 text-primary" />
                  )}
                  <h3 className="font-medium">
                    {currentSubmission.type === 'challenge' 
                      ? `Challenge ${currentSubmission.challenge_id}` 
                      : `Lesson ${currentSubmission.lesson_id}`
                    }
                  </h3>
                  <Badge variant="outline">{currentSubmission.type}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  Student: {currentSubmission.profiles?.full_name || currentSubmission.profiles?.email}
                </p>
                {currentSubmission.submission_text && (
                  <div className="text-sm">
                    <p className="font-medium mb-1">Submission:</p>
                    <p className="whitespace-pre-wrap">{currentSubmission.submission_text}</p>
                  </div>
                )}
                {currentSubmission.reflection && (
                  <div className="text-sm mt-2">
                    <p className="font-medium mb-1">Reflection:</p>
                    <p className="whitespace-pre-wrap">{currentSubmission.reflection}</p>
                  </div>
                )}
              </div>

              {/* Grading Rubric */}
              <div className="space-y-4">
                <h4 className="font-medium">Grading Rubric</h4>
                {getRubric().map((criterion) => (
                  <div key={criterion.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={criterion.id}>{criterion.name}</Label>
                      <span className="text-sm text-muted-foreground">
                        {gradingForm.rubricScores[criterion.id] || 0} / {criterion.maxScore}
                      </span>
                    </div>
                    <Input
                      id={criterion.id}
                      type="number"
                      min="0"
                      max={criterion.maxScore}
                      value={gradingForm.rubricScores[criterion.id] || ''}
                      onChange={(e) => setGradingForm(prev => ({
                        ...prev,
                        rubricScores: {
                          ...prev.rubricScores,
                          [criterion.id]: parseInt(e.target.value) || 0
                        }
                      }))}
                    />
                  </div>
                ))}
                
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between text-lg font-medium">
                    <span>Total Score:</span>
                    <span>{calculateTotalScore()} / 100</span>
                  </div>
                </div>
              </div>

              {/* Override Grade */}
              <div className="space-y-2">
                <Label htmlFor="override-grade">Override Final Grade (Optional)</Label>
                <Input
                  id="override-grade"
                  type="number"
                  min="0"
                  max="100"
                  value={gradingForm.grade}
                  onChange={(e) => setGradingForm(prev => ({ ...prev, grade: e.target.value }))}
                  placeholder="Leave blank to use rubric total"
                />
              </div>

              {/* Comments */}
              <div className="space-y-2">
                <Label htmlFor="comments">Feedback Comments *</Label>
                <Textarea
                  id="comments"
                  value={gradingForm.comments}
                  onChange={(e) => setGradingForm(prev => ({ ...prev, comments: e.target.value }))}
                  placeholder="Provide detailed feedback..."
                  className="min-h-[120px]"
                />
              </div>

              {/* Privacy Setting */}
              <div className="space-y-2">
                <Label htmlFor="privacy">Feedback Privacy</Label>
                <Select
                  value={gradingForm.isPrivate ? "private" : "public"}
                  onValueChange={(value) => setGradingForm(prev => ({ ...prev, isPrivate: value === "private" }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Visible to student</SelectItem>
                    <SelectItem value="private">Private note</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button variant="outline" onClick={resetGradingForm}>
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Reset
                </Button>
                <Button 
                  onClick={handleSubmitGrade}
                  disabled={isSubmitting || !gradingForm.comments.trim()}
                >
                  <Save className="h-4 w-4 mr-1" />
                  {isSubmitting ? 'Saving...' : 'Submit Grade'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};