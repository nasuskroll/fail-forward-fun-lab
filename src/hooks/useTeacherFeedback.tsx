import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface TeacherFeedback {
  id: string;
  teacher_id: string;
  student_id: string;
  challenge_completion_id?: string;
  lesson_completion_id?: string;
  portfolio_id?: string;
  grade?: number;
  comments?: string;
  is_private: boolean;
  created_at: string;
  updated_at: string;
}

export const useTeacherFeedback = () => {
  const [feedback, setFeedback] = useState<TeacherFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchFeedback();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchFeedback = async (studentId?: string) => {
    try {
      let query = supabase.from('teacher_feedback').select('*');
      
      if (studentId) {
        query = query.eq('student_id', studentId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      setFeedback(data || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const addFeedback = async (
    studentId: string,
    grade?: number,
    comments?: string,
    challengeCompletionId?: string,
    lessonCompletionId?: string,
    portfolioId?: string,
    isPrivate: boolean = false
  ) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to provide feedback.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('teacher_feedback')
        .insert({
          teacher_id: user.id,
          student_id: studentId,
          challenge_completion_id: challengeCompletionId,
          lesson_completion_id: lessonCompletionId,
          portfolio_id: portfolioId,
          grade,
          comments,
          is_private: isPrivate,
        });

      if (error) throw error;

      toast({
        title: "Feedback Added! 📝",
        description: "Your feedback has been saved.",
      });
      
      await fetchFeedback();
      return true;
    } catch (error) {
      console.error('Error adding feedback:', error);
      toast({
        title: "Error",
        description: "Failed to add feedback. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateFeedback = async (
    feedbackId: string,
    grade?: number,
    comments?: string,
    isPrivate?: boolean
  ) => {
    if (!user) return false;

    try {
      const updateData: any = {};
      if (grade !== undefined) updateData.grade = grade;
      if (comments !== undefined) updateData.comments = comments;
      if (isPrivate !== undefined) updateData.is_private = isPrivate;

      const { error } = await supabase
        .from('teacher_feedback')
        .update(updateData)
        .eq('id', feedbackId)
        .eq('teacher_id', user.id);

      if (error) throw error;

      await fetchFeedback();
      return true;
    } catch (error) {
      console.error('Error updating feedback:', error);
      return false;
    }
  };

  return {
    feedback,
    loading,
    addFeedback,
    updateFeedback,
    fetchFeedback,
  };
};