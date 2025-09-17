import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from '@/integrations/supabase/client';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Trophy, 
  BookOpen,
  Clock,
  Target,
  Star
} from "lucide-react";

interface Class {
  id: string;
  name: string;
}

interface AnalyticsData {
  totalStudents: number;
  activeStudents: number;
  totalSubmissions: number;
  averageGrade: number;
  completionRate: number;
  topPerformers: Array<{
    student_name: string;
    total_score: number;
    submissions_count: number;
  }>;
  activityTrend: Array<{
    date: string;
    submissions: number;
  }>;
  challengePerformance: Array<{
    challenge_id: number;
    completion_rate: number;
    average_score: number;
  }>;
}

interface TeacherAnalyticsProps {
  classes: Class[];
  selectedClass: Class | null;
}

export const TeacherAnalytics = ({ classes, selectedClass }: TeacherAnalyticsProps) => {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalStudents: 0,
    activeStudents: 0,
    totalSubmissions: 0,
    averageGrade: 0,
    completionRate: 0,
    topPerformers: [],
    activityTrend: [],
    challengePerformance: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'semester'>('month');

  useEffect(() => {
    fetchAnalytics();
  }, [selectedClass, timeRange]);

  const fetchAnalytics = async () => {
    try {
      let studentIds: string[] = [];

      // Get student IDs for selected class or all classes
      if (selectedClass) {
        const { data: memberData } = await supabase
          .from('class_memberships')
          .select('student_id')
          .eq('class_id', selectedClass.id)
          .eq('status', 'active');
        
        studentIds = memberData?.map(m => m.student_id) || [];
      } else {
        // Get all students from teacher's classes
        const classIds = classes.map(c => c.id);
        if (classIds.length > 0) {
          const { data: memberData } = await supabase
            .from('class_memberships')
            .select('student_id')
            .in('class_id', classIds)
            .eq('status', 'active');
          
          studentIds = memberData?.map(m => m.student_id) || [];
        }
      }

      if (studentIds.length === 0) {
        setAnalytics({
          totalStudents: 0,
          activeStudents: 0,
          totalSubmissions: 0,
          averageGrade: 0,
          completionRate: 0,
          topPerformers: [],
          activityTrend: [],
          challengePerformance: []
        });
        setLoading(false);
        return;
      }

      // Calculate date range
      const now = new Date();
      const startDate = new Date();
      switch (timeRange) {
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'semester':
          startDate.setMonth(now.getMonth() - 4);
          break;
      }

      // Fetch submissions data
      const [challengeData, lessonData, feedbackData, profilesData] = await Promise.all([
        supabase
          .from('challenge_completions')
          .select('*')
          .in('user_id', studentIds)
          .gte('completed_at', startDate.toISOString()),
        
        supabase
          .from('lesson_completions')
          .select('*')
          .in('user_id', studentIds)
          .gte('completed_at', startDate.toISOString()),
        
        supabase
          .from('teacher_feedback')
          .select('grade, student_id, created_at, challenge_completion_id')
          .in('student_id', studentIds)
          .gte('created_at', startDate.toISOString())
          .not('grade', 'is', null),
        
        supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', studentIds)
      ]);

      // Calculate metrics
      const totalStudents = studentIds.length;
      const totalSubmissions = (challengeData.data?.length || 0) + (lessonData.data?.length || 0);
      
      // Active students (submitted in time range)
      const activeUserIds = new Set([
        ...(challengeData.data || []).map(s => s.user_id),
        ...(lessonData.data || []).map(s => s.user_id)
      ]);
      const activeStudents = activeUserIds.size;

      // Average grade
      const grades = feedbackData.data?.map(f => f.grade).filter(g => g !== null) || [];
      const averageGrade = grades.length > 0 
        ? grades.reduce((sum, grade) => sum + grade, 0) / grades.length 
        : 0;

      // Completion rate (percentage of students who submitted something)
      const completionRate = totalStudents > 0 ? (activeStudents / totalStudents) * 100 : 0;

      // Top performers
      const studentScores = new Map<string, { total: number, count: number }>();
      feedbackData.data?.forEach(feedback => {
        if (feedback.grade && feedback.student_id) {
          const current = studentScores.get(feedback.student_id) || { total: 0, count: 0 };
          studentScores.set(feedback.student_id, {
            total: current.total + feedback.grade,
            count: current.count + 1
          });
        }
      });

      const profilesMap = (profilesData.data || []).reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {} as Record<string, any>);

      const topPerformers = Array.from(studentScores.entries())
        .map(([studentId, scores]) => ({
          student_name: profilesMap[studentId]?.full_name || profilesMap[studentId]?.email || 'Unknown',
          total_score: Math.round(scores.total / scores.count),
          submissions_count: scores.count
        }))
        .sort((a, b) => b.total_score - a.total_score)
        .slice(0, 5);

      // Activity trend (submissions per day for last 7 days)
      const activityTrend = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const daySubmissions = [
          ...(challengeData.data || []),
          ...(lessonData.data || [])
        ].filter(s => s.completed_at.startsWith(dateStr));
        
        activityTrend.push({
          date: dateStr,
          submissions: daySubmissions.length
        });
      }

      // Challenge performance
      const challengeStats = new Map<number, { completed: number, scores: number[] }>();
      challengeData.data?.forEach(completion => {
        if (completion.challenge_id) {
          const current = challengeStats.get(completion.challenge_id) || { completed: 0, scores: [] };
          challengeStats.set(completion.challenge_id, {
            completed: current.completed + 1,
            scores: current.scores
          });
        }
      });

      // Add grades to challenge stats
      feedbackData.data?.forEach(feedback => {
        const challengeCompletion = challengeData.data?.find(c => 
          c.id === feedback.challenge_completion_id
        );
        if (challengeCompletion && feedback.grade) {
          const current = challengeStats.get(challengeCompletion.challenge_id) || { completed: 0, scores: [] };
          current.scores.push(feedback.grade);
        }
      });

      const challengePerformance = Array.from(challengeStats.entries())
        .map(([challengeId, stats]) => ({
          challenge_id: challengeId,
          completion_rate: totalStudents > 0 ? (stats.completed / totalStudents) * 100 : 0,
          average_score: stats.scores.length > 0 
            ? stats.scores.reduce((sum, score) => sum + score, 0) / stats.scores.length 
            : 0
        }))
        .sort((a, b) => a.challenge_id - b.challenge_id);

      setAnalytics({
        totalStudents,
        activeStudents,
        totalSubmissions,
        averageGrade,
        completionRate,
        topPerformers,
        activityTrend,
        challengePerformance
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Class Analytics</h2>
          <p className="text-muted-foreground">
            {selectedClass ? selectedClass.name : 'All Classes'} • Performance insights
          </p>
        </div>
        
        <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Last Week</SelectItem>
            <SelectItem value="month">Last Month</SelectItem>
            <SelectItem value="semester">This Semester</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">{analytics.totalStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-success" />
              <div>
                <p className="text-sm text-muted-foreground">Active Students</p>
                <p className="text-2xl font-bold">{analytics.activeStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Trophy className="h-5 w-5 text-warning" />
              <div>
                <p className="text-sm text-muted-foreground">Average Grade</p>
                <p className="text-2xl font-bold">{Math.round(analytics.averageGrade)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Target className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">{Math.round(analytics.completionRate)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.topPerformers.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No graded submissions yet
              </p>
            ) : (
              <div className="space-y-3">
                {analytics.topPerformers.map((performer, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded border">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">#{index + 1}</Badge>
                      <span className="font-medium">{performer.student_name}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{performer.total_score}%</p>
                      <p className="text-xs text-muted-foreground">
                        {performer.submissions_count} submissions
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Challenge Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Challenge Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analytics.challengePerformance.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No challenge data available
              </p>
            ) : (
              <div className="space-y-3">
                {analytics.challengePerformance.slice(0, 6).map((challenge) => (
                  <div key={challenge.challenge_id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        Challenge {challenge.challenge_id}
                      </span>
                      <div className="text-right">
                        <p className="text-sm">{Math.round(challenge.completion_rate)}% completion</p>
                        {challenge.average_score > 0 && (
                          <p className="text-xs text-muted-foreground">
                            Avg: {Math.round(challenge.average_score)}%
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all" 
                        style={{ width: `${Math.min(challenge.completion_rate, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Recent Activity Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 h-32">
            {analytics.activityTrend.map((day, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-1">
                <div 
                  className="w-full bg-primary rounded-t transition-all hover:bg-primary/80"
                  style={{ 
                    height: `${Math.max((day.submissions / Math.max(...analytics.activityTrend.map(d => d.submissions), 1)) * 100, 4)}%`,
                    minHeight: '4px'
                  }}
                />
                <span className="text-xs text-muted-foreground">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="text-xs font-medium">{day.submissions}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};