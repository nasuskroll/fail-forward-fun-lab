import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  ClipboardList, 
  Calendar as CalendarIcon,
  Clock,
  Users,
  Trophy,
  BookOpen,
  MoreHorizontal,
  Trash2
} from "lucide-react";
import { format } from "date-fns";

interface Class {
  id: string;
  name: string;
  class_code: string;
}

interface Assignment {
  id: string;
  title: string;
  description?: string;
  assignment_type: string;
  due_date?: string;
  is_required: boolean;
  linked_challenge_id?: number;
  linked_lesson_id?: number;
  created_at: string;
  class_id: string;
  classes?: {
    name: string;
    class_code: string;
  };
  submission_count?: number;
}

interface AssignmentCenterProps {
  classes: Class[];
  selectedClass: Class | null;
}

interface NewAssignmentForm {
  title: string;
  description: string;
  assignment_type: 'custom' | 'challenge' | 'lesson';
  due_date?: Date;
  is_required: boolean;
  class_id: string;
  linked_challenge_id?: string;
  linked_lesson_id?: string;
}

export const AssignmentCenter = ({ classes, selectedClass }: AssignmentCenterProps) => {
  const { toast } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newAssignment, setNewAssignment] = useState<NewAssignmentForm>({
    title: '',
    description: '',
    assignment_type: 'custom',
    is_required: true,
    class_id: selectedClass?.id || (classes[0]?.id || '')
  });

  useEffect(() => {
    fetchAssignments();
  }, [classes, selectedClass]);

  useEffect(() => {
    // Update class_id when selectedClass changes
    if (selectedClass) {
      setNewAssignment(prev => ({ ...prev, class_id: selectedClass.id }));
    }
  }, [selectedClass]);

  const fetchAssignments = async () => {
    try {
      let query = supabase
        .from('assignments')
        .select(`
          *,
          classes!inner(name, class_code),
          assignment_submissions(count)
        `);

      // Filter by selected class if one is chosen
      if (selectedClass) {
        query = query.eq('class_id', selectedClass.id);
      } else if (classes.length > 0) {
        // Filter by teacher's classes
        const classIds = classes.map(c => c.id);
        query = query.in('class_id', classIds);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      const assignmentsWithCounts = (data || []).map(assignment => ({
        ...assignment,
        submission_count: assignment.assignment_submissions?.length || 0
      }));

      setAssignments(assignmentsWithCounts);
    } catch (error) {
      console.error('Error fetching assignments:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load assignments.'
      });
    } finally {
      setLoading(false);
    }
  };

  const createAssignment = async () => {
    if (!newAssignment.title.trim() || !newAssignment.class_id) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill in all required fields.'
      });
      return;
    }

    setIsCreating(true);
    try {
      const assignmentData = {
        title: newAssignment.title.trim(),
        description: newAssignment.description.trim() || null,
        assignment_type: newAssignment.assignment_type,
        due_date: newAssignment.due_date?.toISOString() || null,
        is_required: newAssignment.is_required,
        class_id: newAssignment.class_id,
        linked_challenge_id: newAssignment.linked_challenge_id ? parseInt(newAssignment.linked_challenge_id) : null,
        linked_lesson_id: newAssignment.linked_lesson_id ? parseInt(newAssignment.linked_lesson_id) : null
      };

      const { error } = await supabase
        .from('assignments')
        .insert([assignmentData]);

      if (error) throw error;

      toast({
        title: 'Assignment Created',
        description: `${newAssignment.title} has been created successfully.`
      });

      setNewAssignment({
        title: '',
        description: '',
        assignment_type: 'custom',
        is_required: true,
        class_id: selectedClass?.id || (classes[0]?.id || '')
      });
      setIsCreateOpen(false);
      fetchAssignments();

    } catch (error: any) {
      console.error('Error creating assignment:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to Create Assignment',
        description: error.message || 'An unexpected error occurred.'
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

      toast({
        title: 'Assignment Deleted',
        description: 'The assignment has been removed successfully.'
      });

      fetchAssignments();
    } catch (error: any) {
      console.error('Error deleting assignment:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete assignment.'
      });
    }
  };

  const getAssignmentTypeIcon = (type: string) => {
    switch (type) {
      case 'challenge':
        return <Trophy className="h-4 w-4 text-warning" />;
      case 'lesson':
        return <BookOpen className="h-4 w-4 text-primary" />;
      default:
        return <ClipboardList className="h-4 w-4 text-accent" />;
    }
  };

  const getStatusBadge = (assignment: Assignment) => {
    if (!assignment.due_date) return null;
    
    const dueDate = new Date(assignment.due_date);
    const now = new Date();
    const daysDiff = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) {
      return <Badge variant="destructive">Overdue</Badge>;
    } else if (daysDiff <= 3) {
      return <Badge variant="outline" className="text-warning border-warning">Due Soon</Badge>;
    } else if (daysDiff <= 7) {
      return <Badge variant="outline">Due This Week</Badge>;
    }
    return <Badge variant="outline" className="text-success border-success">Upcoming</Badge>;
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading assignments...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Assignment Center</h2>
          <p className="text-muted-foreground">
            {selectedClass ? `${selectedClass.name} • ` : 'All Classes • '}
            {assignments.length} assignments
          </p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="assignmentTitle">Assignment Title</Label>
                  <Input
                    id="assignmentTitle"
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Entrepreneurship Project"
                  />
                </div>

                <div>
                  <Label htmlFor="assignmentClass">Class</Label>
                  <Select 
                    value={newAssignment.class_id} 
                    onValueChange={(value) => setNewAssignment(prev => ({ ...prev, class_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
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
              </div>

              <div>
                <Label htmlFor="assignmentDescription">Description</Label>
                <Textarea
                  id="assignmentDescription"
                  value={newAssignment.description}
                  onChange={(e) => setNewAssignment(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the assignment requirements..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="assignmentType">Assignment Type</Label>
                  <Select 
                    value={newAssignment.assignment_type} 
                    onValueChange={(value: any) => setNewAssignment(prev => ({ ...prev, assignment_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom Assignment</SelectItem>
                      <SelectItem value="challenge">Link to Challenge</SelectItem>
                      <SelectItem value="lesson">Link to Lesson</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="dueDate">Due Date (Optional)</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {newAssignment.due_date ? format(newAssignment.due_date, "PPP") : "No due date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={newAssignment.due_date}
                        onSelect={(date) => setNewAssignment(prev => ({ ...prev, due_date: date }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {newAssignment.assignment_type === 'challenge' && (
                <div>
                  <Label htmlFor="challengeId">Challenge ID</Label>
                  <Input
                    id="challengeId"
                    type="number"
                    min="1"
                    max="20"
                    value={newAssignment.linked_challenge_id || ''}
                    onChange={(e) => setNewAssignment(prev => ({ ...prev, linked_challenge_id: e.target.value }))}
                    placeholder="Enter challenge number (1-20)"
                  />
                </div>
              )}

              {newAssignment.assignment_type === 'lesson' && (
                <div>
                  <Label htmlFor="lessonId">Lesson ID</Label>
                  <Input
                    id="lessonId"
                    type="number"
                    min="1"
                    max="4"
                    value={newAssignment.linked_lesson_id || ''}
                    onChange={(e) => setNewAssignment(prev => ({ ...prev, linked_lesson_id: e.target.value }))}
                    placeholder="Enter lesson number (1-4)"
                  />
                </div>
              )}

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isRequired"
                  checked={newAssignment.is_required}
                  onChange={(e) => setNewAssignment(prev => ({ ...prev, is_required: e.target.checked }))}
                />
                <Label htmlFor="isRequired">Required Assignment</Label>
              </div>

              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setIsCreateOpen(false)}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={createAssignment}
                  disabled={isCreating || !newAssignment.title.trim() || !newAssignment.class_id}
                >
                  {isCreating ? 'Creating...' : 'Create Assignment'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Assignments List */}
      {assignments.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <ClipboardList className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No Assignments Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first assignment to start collecting student work.
            </p>
            <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Assignment
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => (
            <Card key={assignment.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getAssignmentTypeIcon(assignment.assignment_type)}
                      <h3 className="font-medium">{assignment.title}</h3>
                      
                      <Badge variant="outline">
                        {assignment.assignment_type}
                      </Badge>
                      
                      {assignment.is_required && (
                        <Badge variant="destructive" className="text-xs">Required</Badge>
                      )}
                      
                      {getStatusBadge(assignment)}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                      <span>{assignment.classes?.name} ({assignment.classes?.class_code})</span>
                      
                      {assignment.due_date && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Due {format(new Date(assignment.due_date), "MMM d, yyyy")}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {assignment.submission_count || 0} submissions
                      </div>
                    </div>
                    
                    {assignment.description && (
                      <p className="text-sm line-clamp-2 mb-2">
                        {assignment.description}
                      </p>
                    )}
                    
                    {(assignment.linked_challenge_id || assignment.linked_lesson_id) && (
                      <div className="text-xs text-muted-foreground">
                        Linked to: {assignment.linked_challenge_id 
                          ? `Challenge ${assignment.linked_challenge_id}` 
                          : `Lesson ${assignment.linked_lesson_id}`
                        }
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      View Submissions
                    </Button>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      onClick={() => deleteAssignment(assignment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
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