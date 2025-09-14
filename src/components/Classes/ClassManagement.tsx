import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Users, Plus, Copy, Settings, Eye } from 'lucide-react';

interface Class {
  id: string;
  name: string;
  description: string | null;
  class_code: string;
  created_at: string;
  is_active: boolean;
  student_count?: number;
}

export const ClassManagement = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newClass, setNewClass] = useState({ name: '', description: '', subject_prefix: '' });
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchClasses();
    }
  }, [user]);

  const fetchClasses = async () => {
    try {
      // Get classes with student count
      const { data: classesData, error } = await supabase
        .from('classes')
        .select(`
          *,
          class_memberships!inner(count)
        `)
        .eq('teacher_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform the data to include student count
      const classesWithCount = classesData?.map(cls => ({
        ...cls,
        student_count: cls.class_memberships?.[0]?.count || 0
      })) || [];

      setClasses(classesWithCount);
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load classes.'
      });
    } finally {
      setLoading(false);
    }
  };

  const createClass = async () => {
    if (!newClass.name.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Class name is required.'
      });
      return;
    }

    console.log('🚀 Starting class creation...');
    console.log('User authenticated:', !!user);
    console.log('User ID:', user?.id);
    console.log('User object:', user);
    console.log('Class data:', newClass);

    if (!user?.id) {
      console.error('❌ No user ID found!');
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to create a class.'
      });
      return;
    }

    setIsCreating(true);
    try {
      console.log('📝 Generating class code...');
      console.log('Subject prefix:', newClass.subject_prefix.toUpperCase() || 'CLASS');
      
      // Generate class code using the database function
      const { data: codeData, error: codeError } = await supabase
        .rpc('generate_class_code', { 
          subject_prefix: newClass.subject_prefix.toUpperCase() || 'CLASS' 
        });

      console.log('Class code response:', { codeData, codeError });

      if (codeError) {
        console.error('❌ Error generating class code:', codeError);
        throw codeError;
      }

      console.log('✅ Generated class code:', codeData);
      console.log('📚 Creating class record...');

      // Create the class
      const insertData = {
        teacher_id: user?.id,
        name: newClass.name,
        description: newClass.description || null,
        class_code: codeData
      };
      
      console.log('Insert data:', insertData);

      const { data, error } = await supabase
        .from('classes')
        .insert([insertData])
        .select()
        .single();

      console.log('Class creation response:', { data, error });

      if (error) {
        console.error('❌ Error creating class:', error);
        console.error('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw error;
      }

      toast({
        title: 'Class created!',
        description: `Class "${newClass.name}" created with code: ${codeData}`
      });

      setClasses([{ ...data, student_count: 0 }, ...classes]);
      setNewClass({ name: '', description: '', subject_prefix: '' });
      setShowCreateDialog(false);
    } catch (error) {
      console.error('Error creating class:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create class.'
      });
    } finally {
      setIsCreating(false);
    }
  };

  const copyClassCode = async (classCode: string) => {
    try {
      await navigator.clipboard.writeText(classCode);
      toast({
        title: 'Copied!',
        description: 'Class code copied to clipboard.'
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to copy class code.'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Loading classes...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Class Management</h2>
          <p className="text-muted-foreground">Create and manage your classes</p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Class Name</label>
                <Input
                  placeholder="e.g., Business Entrepreneurship 2024"
                  value={newClass.name}
                  onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Subject Prefix (for class code)</label>
                <Input
                  placeholder="e.g., MATH, ENG, BIZZ"
                  value={newClass.subject_prefix}
                  onChange={(e) => setNewClass({ ...newClass, subject_prefix: e.target.value })}
                  maxLength={5}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Will generate code like: {newClass.subject_prefix.toUpperCase() || 'CLASS'}-2024A
                </p>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Description (Optional)</label>
                <Textarea
                  placeholder="Brief description of the class"
                  value={newClass.description}
                  onChange={(e) => setNewClass({ ...newClass, description: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={createClass} disabled={isCreating} className="flex-1">
                  {isCreating ? 'Creating...' : 'Create Class'}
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
            <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No classes yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first class to start inviting students
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Class
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <Card key={cls.id} className="group hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{cls.name}</CardTitle>
                    {cls.description && (
                      <p className="text-sm text-muted-foreground">{cls.description}</p>
                    )}
                  </div>
                  <Badge variant={cls.is_active ? 'default' : 'secondary'}>
                    {cls.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Class Code</p>
                      <p className="text-lg font-mono font-bold">{cls.class_code}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyClassCode(cls.class_code)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{cls.student_count || 0} students</span>
                    </div>
                    <div className="text-muted-foreground">
                      Created {new Date(cls.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Eye className="h-4 w-4 mr-2" />
                      View Students
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Settings className="h-4 w-4 mr-2" />
                      Manage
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