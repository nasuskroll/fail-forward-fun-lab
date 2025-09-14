import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Calendar as CalendarIcon, Clock, Users, Target, BookOpen, Trophy, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface Assignment {
  id: string;
  title: string;
  description: string | null;
  assignment_type: string;
  linked_lesson_id: number | null;
  linked_challenge_id: number | null;
  due_date: string | null;
  is_required: boolean;
  created_at: string;
  class_id: string;
  classes?: {
    name: string;
    class_code: string;
  };
  submission_count?: number;
}

interface Class {
  id: string;
  name: string;
  class_code: string;
}

export const AssignmentManagement = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    class_id: '',
    assignment_type: 'custom',
    linked_lesson_id: '',
    linked_challenge_id: '',
    is_required: true,
    has_due_date: false
  });
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch teacher's classes
      const { data: classesData, error: classesError } = await supabase
        .from('classes')
        .select('id, name, class_code')
        .eq('teacher_id', user?.id)
        .eq('is_active', true);

      if (classesError) throw classesError;
      setClasses(classesData || []);

      // Fetch assignments with class info and submission counts
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('assignments')
        .select(`
          *,
          classes!inner(name, class_code, teacher_id),
          assignment_submissions(count)
        `)
        .eq('classes.teacher_id', user?.id)
        .order('created_at', { ascending: false });

      if (assignmentsError) throw assignmentsError;

      // Transform data to include submission count
      const assignmentsWithCount = assignmentsData?.map(assignment => ({
        ...assignment,
        submission_count: assignment.assignment_submissions?.[0]?.count || 0
      })) || [];

      setAssignments(assignmentsWithCount);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load assignments and classes.'
      });
    } finally {
      setLoading(false);
    }
  };

  const createAssignment = async () => {
    if (!newAssignment.title.trim() || !newAssignment.class_id) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Title and class are required.'
      });
      return;
    }

    setIsCreating(true);
    try {
      const assignmentData = {
        title: newAssignment.title,
        description: newAssignment.description || null,
        class_id: newAssignment.class_id,
        assignment_type: newAssignment.assignment_type,
        linked_lesson_id: newAssignment.linked_lesson_id ? parseInt(newAssignment.linked_lesson_id) : null,
        linked_challenge_id: newAssignment.linked_challenge_id ? parseInt(newAssignment.linked_challenge_id) : null,
        is_required: newAssignment.is_required,
        due_date: newAssignment.has_due_date && selectedDate ? selectedDate.toISOString() : null
      };

      const { data, error } = await supabase
        .from('assignments')
        .insert([assignmentData])
        .select(`
          *,
          classes(name, class_code)
        `)
        .single();

      if (error) throw error;

      toast({
        title: 'Assignment created!',
        description: `Assignment "${newAssignment.title}" has been created.`
      });

      setAssignments([{ ...data, submission_count: 0 }, ...assignments]);
      setNewAssignment({
        title: '',
        description: '',
        class_id: '',
        assignment_type: 'custom',
        linked_lesson_id: '',
        linked_challenge_id: '',
        is_required: true,
        has_due_date: false
      });
      setSelectedDate(undefined);
      setShowCreateDialog(false);
    } catch (error) {
      console.error('Error creating assignment:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create assignment.'
      });
    } finally {
      setIsCreating(false);
    }
  };

  const deleteAssignment = async (assignmentId: string) => {
    try {
      const { error } = await supabase
        .from('assignments')
        .delete()
        .eq('id', assignmentId);

      if (error) throw error;

      setAssignments(assignments.filter(a => a.id !== assignmentId));
      toast({
        title: 'Assignment deleted',
        description: 'The assignment has been removed.'
      });
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete assignment.'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Loading assignments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Assignment Management</h2>
          <p className="text-muted-foreground">Create and manage assignments for your classes</p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button disabled={classes.length === 0}>
              <Plus className="h-4 w-4 mr-2" />
              Create Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium mb-2 block">Assignment Title</label>
                  <Input
                    placeholder="e.g., Create a Business Plan"
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Class</label>
                  <Select value={newAssignment.class_id} onValueChange={(value) => setNewAssignment({ ...newAssignment, class_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id}>
                          {cls.name} ({cls.class_code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Assignment Type</label>
                  <Select value={newAssignment.assignment_type} onValueChange={(value) => setNewAssignment({ ...newAssignment, assignment_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom Assignment</SelectItem>
                      <SelectItem value="lesson">Lesson Assignment</SelectItem>
                      <SelectItem value="challenge">Challenge Assignment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {newAssignment.assignment_type === 'lesson' && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Lesson ID</label>
                    <Input
                      type="number"
                      placeholder="e.g., 1"
                      value={newAssignment.linked_lesson_id}
                      onChange={(e) => setNewAssignment({ ...newAssignment, linked_lesson_id: e.target.value })}
                    />
                  </div>
                )}

                {newAssignment.assignment_type === 'challenge' && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Challenge ID</label>
                    <Input
                      type="number"
                      placeholder="e.g., 1"
                      value={newAssignment.linked_challenge_id}
                      onChange={(e) => setNewAssignment({ ...newAssignment, linked_challenge_id: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Description</label>
                <Textarea
                  placeholder="Describe what students need to do..."
                  value={newAssignment.description}
                  onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="required"
                  checked={newAssignment.is_required}
                  onCheckedChange={(checked) => setNewAssignment({ ...newAssignment, is_required: !!checked })}
                />
                <label htmlFor="required" className="text-sm font-medium">Required assignment</label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="due_date"
                  checked={newAssignment.has_due_date}
                  onCheckedChange={(checked) => setNewAssignment({ ...newAssignment, has_due_date: !!checked })}
                />
                <label htmlFor="due_date" className="text-sm font-medium">Set due date</label>
              </div>

              {newAssignment.has_due_date && (
                <div>
                  <label className="text-sm font-medium mb-2 block">Due Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : "Select due date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        initialFocus
                        disabled={(date) => date < new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button onClick={createAssignment} disabled={isCreating} className="flex-1">
                  {isCreating ? 'Creating...' : 'Create Assignment'}
                </Button>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {classes.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No classes yet</h3>
            <p className="text-muted-foreground mb-4">
              Create a class first to start creating assignments
            </p>
          </CardContent>
        </Card>
      ) : assignments.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No assignments yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first assignment to give students tasks and deadlines
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Assignment
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => (
            <Card key={assignment.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg">{assignment.title}</CardTitle>
                      <Badge variant={assignment.is_required ? 'default' : 'secondary'}>
                        {assignment.is_required ? 'Required' : 'Optional'}
                      </Badge>
                      <Badge variant="outline">
                        {assignment.assignment_type === 'lesson' && <BookOpen className="h-3 w-3 mr-1" />}
                        {assignment.assignment_type === 'challenge' && <Trophy className="h-3 w-3 mr-1" />}
                        {assignment.assignment_type === 'custom' && <Target className="h-3 w-3 mr-1" />}
                        {assignment.assignment_type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Class: {assignment.classes?.name} ({assignment.classes?.class_code})
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteAssignment(assignment.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {assignment.description && (
                  <p className="text-sm mb-4">{assignment.description}</p>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm">
                    {assignment.due_date ? (
                      <div className="flex items-center gap-1 text-orange-600">
                        <Clock className="h-4 w-4" />
                        Due {format(new Date(assignment.due_date), "MMM d, yyyy")}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-green-600">
                        <Clock className="h-4 w-4" />
                        No due date
                      </div>
                    )}
                    
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {assignment.submission_count || 0} submissions
                    </div>
                  </div>
                  
                  <Button variant="outline" size="sm">
                    View Submissions
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};