import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from '@/integrations/supabase/client';
import { 
  GraduationCap, 
  Users, 
  ClipboardList, 
  MessageSquare, 
  BarChart3,
  School,
  Clock,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { ClassOverview } from "./components/ClassOverview";
import { SubmissionQueue } from "./components/SubmissionQueue";
import { GradingInterface } from "./components/GradingInterface";
import { StudentRosterManager } from "./components/StudentRosterManager";
import { TeacherAnalytics } from "./components/TeacherAnalytics";
import { AssignmentCenter } from "./components/AssignmentCenter";

interface Class {
  id: string;
  name: string;
  description?: string;
  class_code: string;
  created_at: string;
  is_active: boolean;
  student_count?: number;
}

interface DashboardStats {
  totalClasses: number;
  totalStudents: number;
  pendingSubmissions: number;
  recentActivity: number;
}

export const EnhancedTeacherDashboard = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<DashboardStats>({
    totalClasses: 0,
    totalStudents: 0,
    pendingSubmissions: 0,
    recentActivity: 0
  });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch classes with student counts
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select(`
          *,
          class_memberships!inner(count)
        `)
        .eq('teacher_id', user?.id)
        .eq('is_active', true);

      if (classError) throw classError;

      const classesWithCounts = (classData || []).map(cls => ({
        ...cls,
        student_count: cls.class_memberships?.length || 0
      }));

      setClasses(classesWithCounts);

      // Calculate dashboard stats
      const totalStudents = classesWithCounts.reduce((sum, cls) => sum + (cls.student_count || 0), 0);
      
      // Get pending submissions count
      const { count: pendingCount } = await supabase
        .from('challenge_completions')
        .select('*', { count: 'exact', head: true })
        .gte('completed_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

      // Get recent activity count (last 24 hours)
      const { count: recentCount } = await supabase
        .from('challenge_completions')
        .select('*', { count: 'exact', head: true })
        .gte('completed_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

      setStats({
        totalClasses: classesWithCounts.length,
        totalStudents,
        pendingSubmissions: pendingCount || 0,
        recentActivity: recentCount || 0
      });

      // Set first class as selected by default
      if (classesWithCounts.length > 0 && !selectedClass) {
        setSelectedClass(classesWithCounts[0]);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading teacher dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6" />
          <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          {stats.totalClasses} {stats.totalClasses === 1 ? 'Class' : 'Classes'}
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <School className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Total Classes</p>
                <p className="text-2xl font-bold">{stats.totalClasses}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-success" />
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">{stats.totalStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-warning" />
              <div>
                <p className="text-sm text-muted-foreground">Pending Reviews</p>
                <p className="text-2xl font-bold">{stats.pendingSubmissions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm text-muted-foreground">Recent Activity</p>
                <p className="text-2xl font-bold">{stats.recentActivity}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <School className="h-4 w-4" />
            Classes
          </TabsTrigger>
          <TabsTrigger value="roster" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Students
          </TabsTrigger>
          <TabsTrigger value="assignments" className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            Assignments
          </TabsTrigger>
          <TabsTrigger value="submissions" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Queue
          </TabsTrigger>
          <TabsTrigger value="grading" className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Grading
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <ClassOverview 
            classes={classes}
            selectedClass={selectedClass}
            onClassSelect={setSelectedClass}
            onClassUpdate={fetchDashboardData}
          />
        </TabsContent>

        <TabsContent value="roster" className="space-y-4">
          {selectedClass ? (
            <StudentRosterManager 
              classId={selectedClass.id}
              className={selectedClass.name}
            />
          ) : (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Select a class to view students</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <AssignmentCenter 
            classes={classes}
            selectedClass={selectedClass}
          />
        </TabsContent>

        <TabsContent value="submissions" className="space-y-4">
          <SubmissionQueue 
            selectedClass={selectedClass}
            classes={classes}
          />
        </TabsContent>

        <TabsContent value="grading" className="space-y-4">
          <GradingInterface 
            selectedClass={selectedClass}
          />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <TeacherAnalytics 
            classes={classes}
            selectedClass={selectedClass}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};