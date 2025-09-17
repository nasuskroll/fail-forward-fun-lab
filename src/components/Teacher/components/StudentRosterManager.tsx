import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  UserPlus, 
  Mail, 
  Calendar, 
  Trophy, 
  BookOpen,
  MoreHorizontal,
  CheckCircle2,
  Clock
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Student {
  id: string;
  full_name?: string;
  email?: string;
  joined_at: string;
  status: string;
  challenge_count?: number;
  lesson_count?: number;
  last_activity?: string;
}

interface StudentRosterManagerProps {
  classId: string;
  className: string;
}

export const StudentRosterManager = ({ classId, className }: StudentRosterManagerProps) => {
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchStudents();
  }, [classId]);

  const fetchStudents = async () => {
    try {
      // Get class memberships with student profiles
      const { data: memberships, error: memberError } = await supabase
        .from('class_memberships')
        .select(`
          student_id,
          joined_at,
          status,
          profiles!inner(
            id,
            full_name,
            email
          )
        `)
        .eq('class_id', classId)
        .eq('status', 'active');

      if (memberError) throw memberError;

      // Get activity data for each student
      const studentIds = memberships?.map(m => m.student_id) || [];
      
      const [challengeData, lessonData] = await Promise.all([
        supabase
          .from('challenge_completions')
          .select('user_id, completed_at')
          .in('user_id', studentIds),
        
        supabase
          .from('lesson_completions')
          .select('user_id, completed_at')
          .in('user_id', studentIds)
      ]);

      // Aggregate activity data
      const activityMap = new Map();
      
      challengeData.data?.forEach(item => {
        if (!activityMap.has(item.user_id)) {
          activityMap.set(item.user_id, { challenges: 0, lessons: 0, lastActivity: null });
        }
        const userActivity = activityMap.get(item.user_id);
        userActivity.challenges++;
        if (!userActivity.lastActivity || new Date(item.completed_at) > new Date(userActivity.lastActivity)) {
          userActivity.lastActivity = item.completed_at;
        }
      });

      lessonData.data?.forEach(item => {
        if (!activityMap.has(item.user_id)) {
          activityMap.set(item.user_id, { challenges: 0, lessons: 0, lastActivity: null });
        }
        const userActivity = activityMap.get(item.user_id);
        userActivity.lessons++;
        if (!userActivity.lastActivity || new Date(item.completed_at) > new Date(userActivity.lastActivity)) {
          userActivity.lastActivity = item.completed_at;
        }
      });

      // Combine data
      const studentsWithActivity = memberships?.map(membership => {
        const activity = activityMap.get(membership.student_id) || { challenges: 0, lessons: 0, lastActivity: null };
        return {
          id: membership.student_id,
          full_name: membership.profiles.full_name,
          email: membership.profiles.email,
          joined_at: membership.joined_at,
          status: membership.status,
          challenge_count: activity.challenges,
          lesson_count: activity.lessons,
          last_activity: activity.lastActivity
        };
      }) || [];

      setStudents(studentsWithActivity);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load student roster.'
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getActivityStatus = (lastActivity?: string) => {
    if (!lastActivity) return { label: 'No Activity', color: 'text-muted-foreground' };
    
    const daysSinceActivity = (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSinceActivity < 1) return { label: 'Active Today', color: 'text-success' };
    if (daysSinceActivity < 7) return { label: 'Active This Week', color: 'text-primary' };
    if (daysSinceActivity < 30) return { label: 'Active This Month', color: 'text-warning' };
    return { label: 'Inactive', color: 'text-destructive' };
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading student roster...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Student Roster</h2>
          <p className="text-muted-foreground">{className} • {students.length} students</p>
        </div>
        <Button className="gap-2">
          <UserPlus className="h-4 w-4" />
          Invite Students
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search students..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Student List */}
      {filteredStudents.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <UserPlus className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No Students Yet</h3>
            <p className="text-muted-foreground mb-4">
              Share your class code with students to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredStudents.map((student) => {
            const activityStatus = getActivityStatus(student.last_activity);
            
            return (
              <Card key={student.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(student.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">
                            {student.full_name || 'Unknown Student'}
                          </h3>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${activityStatus.color}`}
                          >
                            {activityStatus.label}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {student.email}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Joined {formatDistanceToNow(new Date(student.joined_at), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      {/* Activity Stats */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Trophy className="h-4 w-4 text-warning" />
                          <span>{student.challenge_count || 0} challenges</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <BookOpen className="h-4 w-4 text-primary" />
                          <span>{student.lesson_count || 0} lessons</span>
                        </div>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          View Progress
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};