import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { 
  Clock, 
  Trophy, 
  BookOpen, 
  MessageSquare, 
  User,
  Calendar,
  Filter,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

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
  has_feedback?: boolean;
}

interface Class {
  id: string;
  name: string;
  class_code: string;
}

interface SubmissionQueueProps {
  selectedClass: Class | null;
  classes: Class[];
}

export const SubmissionQueue = ({ selectedClass, classes }: SubmissionQueueProps) => {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'graded'>('pending');
  const [typeFilter, setTypeFilter] = useState<'all' | 'challenge' | 'lesson'>('all');

  useEffect(() => {
    fetchSubmissions();
  }, [selectedClass, filter, typeFilter]);

  const fetchSubmissions = async () => {
    try {
      let query = supabase.from('challenge_completions').select('*');
      let lessonQuery = supabase.from('lesson_completions').select('*');

      // If a specific class is selected, filter by class members
      if (selectedClass) {
        const { data: memberData } = await supabase
          .from('class_memberships')
          .select('student_id')
          .eq('class_id', selectedClass.id)
          .eq('status', 'active');

        const studentIds = memberData?.map(m => m.student_id) || [];
        if (studentIds.length === 0) {
          setSubmissions([]);
          setLoading(false);
          return;
        }

        query = query.in('user_id', studentIds);
        lessonQuery = lessonQuery.in('user_id', studentIds);
      }

      // Fetch challenge and lesson submissions
      const [challengeData, lessonData] = await Promise.all([
        query.order('completed_at', { ascending: false }),
        lessonQuery.order('completed_at', { ascending: false })
      ]);

      if (challengeData.error) throw challengeData.error;
      if (lessonData.error) throw lessonData.error;

      // Get user profiles
      const allUserIds = [
        ...(challengeData.data || []).map(item => item.user_id),
        ...(lessonData.data || []).map(item => item.user_id)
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

      // Check for existing feedback
      const submissionIds = [
        ...(challengeData.data || []).map(item => item.id),
        ...(lessonData.data || []).map(item => item.id)
      ];

      const { data: feedbackData } = await supabase
        .from('teacher_feedback')
        .select('challenge_completion_id, lesson_completion_id')
        .or(`challenge_completion_id.in.(${submissionIds.join(',')}),lesson_completion_id.in.(${submissionIds.join(',')})`);

      const feedbackMap = new Set([
        ...(feedbackData || []).map(f => f.challenge_completion_id).filter(Boolean),
        ...(feedbackData || []).map(f => f.lesson_completion_id).filter(Boolean)
      ]);

      // Combine and format submissions
      const allSubmissions: Submission[] = [
        ...(challengeData.data || []).map(item => ({ 
          ...item, 
          type: 'challenge' as const,
          profiles: profilesMap[item.user_id] || {},
          has_feedback: feedbackMap.has(item.id)
        })),
        ...(lessonData.data || []).map(item => ({ 
          ...item, 
          type: 'lesson' as const,
          profiles: profilesMap[item.user_id] || {},
          has_feedback: feedbackMap.has(item.id)
        }))
      ].sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());

      // Apply filters
      let filteredSubmissions = allSubmissions;

      if (filter === 'pending') {
        filteredSubmissions = allSubmissions.filter(s => !s.has_feedback);
      } else if (filter === 'graded') {
        filteredSubmissions = allSubmissions.filter(s => s.has_feedback);
      }

      if (typeFilter !== 'all') {
        filteredSubmissions = filteredSubmissions.filter(s => s.type === typeFilter);
      }

      setSubmissions(filteredSubmissions);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load submissions.'
      });
    } finally {
      setLoading(false);
    }
  };

  const getSubmissionTitle = (submission: Submission) => {
    if (submission.challenge_id) {
      return `Challenge ${submission.challenge_id}`;
    } else if (submission.lesson_id) {
      return `Lesson ${submission.lesson_id}`;
    }
    return 'Unknown Submission';
  };

  const getPriorityBadge = (submission: Submission) => {
    const daysSinceSubmission = (Date.now() - new Date(submission.completed_at).getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSinceSubmission > 7) {
      return <Badge variant="destructive">Overdue</Badge>;
    } else if (daysSinceSubmission > 3) {
      return <Badge variant="outline" className="text-warning border-warning">Due Soon</Badge>;
    } else if (daysSinceSubmission < 1) {
      return <Badge variant="outline" className="text-success border-success">New</Badge>;
    }
    return null;
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading submissions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Submission Queue</h2>
          <p className="text-muted-foreground">
            {selectedClass ? `${selectedClass.name} • ` : 'All Classes • '}
            {submissions.length} submissions
          </p>
        </div>
        
        {/* Filters */}
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="graded">Graded</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={(value: any) => setTypeFilter(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="challenge">Challenges</SelectItem>
              <SelectItem value="lesson">Lessons</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Submissions List */}
      {submissions.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No Submissions</h3>
            <p className="text-muted-foreground">
              {filter === 'pending' 
                ? 'All submissions have been reviewed!'
                : 'No submissions found for the selected filters.'
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <Card key={submission.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {submission.type === 'challenge' ? (
                        <Trophy className="h-4 w-4 text-warning" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-primary" />
                      )}
                      
                      <span className="font-medium">{getSubmissionTitle(submission)}</span>
                      
                      <Badge variant={submission.type === 'challenge' ? "default" : "secondary"}>
                        {submission.type}
                      </Badge>
                      
                      {getPriorityBadge(submission)}
                      
                      {submission.has_feedback && (
                        <Badge variant="outline" className="text-success border-success">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Graded
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {submission.profiles?.full_name || submission.profiles?.email || 'Unknown Student'}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Submitted {formatDistanceToNow(new Date(submission.completed_at), { addSuffix: true })}
                      </div>
                    </div>
                    
                    {submission.submission_text && (
                      <p className="text-sm line-clamp-2 mb-2">
                        {submission.submission_text}
                      </p>
                    )}
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      {submission.submission_images && submission.submission_images.length > 0 && (
                        <span>{submission.submission_images.length} attachments</span>
                      )}
                      {submission.reflection && (
                        <span>Includes reflection</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                    <Button size="sm" className="gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {submission.has_feedback ? 'Update' : 'Grade'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};