import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Users, BookOpen } from 'lucide-react';

export const JoinClass = () => {
  const [classCode, setClassCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const joinClass = async () => {
    if (!classCode.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter a class code.'
      });
      return;
    }

    setIsJoining(true);
    try {
      // First, check if the class exists and is active
      const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('id, name, teacher_id')
        .eq('class_code', classCode.toUpperCase())
        .eq('is_active', true)
        .single();

      if (classError || !classData) {
        toast({
          variant: 'destructive',
          title: 'Invalid Class Code',
          description: 'The class code you entered is not valid or the class is inactive.'
        });
        return;
      }

      // Check if user is already a member
      const { data: existingMembership } = await supabase
        .from('class_memberships')
        .select('id')
        .eq('class_id', classData.id)
        .eq('student_id', user?.id)
        .single();

      if (existingMembership) {
        toast({
          variant: 'destructive',
          title: 'Already Joined',
          description: 'You are already a member of this class.'
        });
        return;
      }

      // Join the class
      const { error: joinError } = await supabase
        .from('class_memberships')
        .insert([{
          class_id: classData.id,
          student_id: user?.id,
          status: 'active'
        }]);

      if (joinError) throw joinError;

      toast({
        title: 'Successfully Joined!',
        description: `You have joined the class: ${classData.name}`
      });

      setClassCode('');
    } catch (error) {
      console.error('Error joining class:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to join class. Please try again.'
      });
    } finally {
      setIsJoining(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      joinClass();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Join a Class
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Enter the class code provided by your teacher to join their class.
        </p>
        
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium mb-2 block">Class Code</label>
            <Input
              placeholder="e.g., MATH-2024A"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value.toUpperCase())}
              onKeyPress={handleKeyPress}
              disabled={isJoining}
            />
          </div>
          
          <Button 
            onClick={joinClass} 
            disabled={isJoining || !classCode.trim()}
            className="w-full"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            {isJoining ? 'Joining...' : 'Join Class'}
          </Button>
        </div>

        <div className="pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            <p className="font-medium mb-1">How to get a class code:</p>
            <ul className="space-y-1 text-xs">
              <li>• Ask your teacher for the class code</li>
              <li>• Class codes are usually in format: SUBJECT-YEAR</li>
              <li>• Examples: MATH-2024A, ENG-2024B, BIZZ-2024A</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};