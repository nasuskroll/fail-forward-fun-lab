import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Users, 
  Calendar, 
  Copy, 
  MoreHorizontal, 
  Settings,
  BookOpen,
  Trophy
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Class {
  id: string;
  name: string;
  description?: string;
  class_code: string;
  created_at: string;
  is_active: boolean;
  student_count?: number;
}

interface ClassOverviewProps {
  classes: Class[];
  selectedClass: Class | null;
  onClassSelect: (cls: Class) => void;
  onClassUpdate: () => void;
}

interface NewClassForm {
  name: string;
  description: string;
  subject_prefix: string;
}

export const ClassOverview = ({ 
  classes, 
  selectedClass, 
  onClassSelect, 
  onClassUpdate 
}: ClassOverviewProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newClass, setNewClass] = useState<NewClassForm>({
    name: '',
    description: '',
    subject_prefix: 'CLASS'
  });

  const createClass = async () => {
    if (!user?.id) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to create a class.'
      });
      return;
    }

    if (!newClass.name.trim()) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please enter a class name.'
      });
      return;
    }

    setIsCreating(true);
    try {
      // Generate class code
      const { data: codeData, error: codeError } = await supabase
        .rpc('generate_class_code', { 
          subject_prefix: newClass.subject_prefix.toUpperCase() || 'CLASS' 
        });

      if (codeError) throw codeError;

      // Create the class
      const { data, error } = await supabase
        .from('classes')
        .insert([{
          teacher_id: user.id,
          name: newClass.name.trim(),
          description: newClass.description.trim() || null,
          class_code: codeData
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Class Created',
        description: `${newClass.name} has been created successfully.`
      });

      setNewClass({ name: '', description: '', subject_prefix: 'CLASS' });
      setIsCreateOpen(false);
      onClassUpdate();

    } catch (error: any) {
      console.error('Error creating class:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to Create Class',
        description: error.message || 'An unexpected error occurred.'
      });
    } finally {
      setIsCreating(false);
    }
  };

  const copyClassCode = (classCode: string) => {
    navigator.clipboard.writeText(classCode);
    toast({
      title: 'Code Copied',
      description: 'Class code copied to clipboard.'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">My Classes</h2>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="className">Class Name</Label>
                <Input
                  id="className"
                  value={newClass.name}
                  onChange={(e) => setNewClass(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Introduction to Business"
                />
              </div>

              <div>
                <Label htmlFor="subjectPrefix">Subject Code</Label>
                <Input
                  id="subjectPrefix"
                  value={newClass.subject_prefix}
                  onChange={(e) => setNewClass(prev => ({ ...prev, subject_prefix: e.target.value }))}
                  placeholder="e.g., BUS, MATH, ENG"
                  maxLength={5}
                />
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={newClass.description}
                  onChange={(e) => setNewClass(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the class..."
                />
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
                  onClick={createClass}
                  disabled={isCreating || !newClass.name.trim()}
                >
                  {isCreating ? 'Creating...' : 'Create Class'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Classes Grid */}
      {classes.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No Classes Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first class to start managing students and assignments.
            </p>
            <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Your First Class
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => (
            <Card 
              key={cls.id} 
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedClass?.id === cls.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => onClassSelect(cls)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{cls.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {cls.class_code}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyClassCode(cls.class_code);
                        }}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent>
                {cls.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {cls.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {cls.student_count || 0} students
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>
                      Created {formatDistanceToNow(new Date(cls.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
                
                <div className="mt-4 pt-3 border-t">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Settings className="h-3 w-3 mr-1" />
                      Manage
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Trophy className="h-3 w-3 mr-1" />
                      View Progress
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