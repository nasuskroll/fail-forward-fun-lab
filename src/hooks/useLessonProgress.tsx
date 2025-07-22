
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useLessonProgress = () => {
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchCompletedLessons();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchCompletedLessons = async () => {
    try {
      const { data, error } = await supabase
        .from('lesson_completions')
        .select('lesson_id')
        .eq('user_id', user?.id);

      if (error) throw error;

      setCompletedLessons(data?.map(item => item.lesson_id) || []);
    } catch (error) {
      console.error('Error fetching completed lessons:', error);
    } finally {
      setLoading(false);
    }
  };

  const markLessonComplete = async (lessonId: number) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to track your progress.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('lesson_completions')
        .upsert({
          user_id: user.id,
          lesson_id: lessonId,
        });

      if (error) throw error;

      setCompletedLessons(prev => [...new Set([...prev, lessonId])]);
      
      toast({
        title: "Lesson Complete! 🎉",
        description: "Your progress has been saved.",
      });
      
      return true;
    } catch (error) {
      console.error('Error marking lesson complete:', error);
      toast({
        title: "Error",
        description: "Failed to save progress. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const saveReflection = async (lessonId: number, questionId: string, response: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('lesson_reflections')
        .upsert({
          user_id: user.id,
          lesson_id: lessonId,
          question_id: questionId,
          response: response,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error saving reflection:', error);
      return false;
    }
  };

  const getReflections = async (lessonId: number) => {
    if (!user) return {};

    try {
      const { data, error } = await supabase
        .from('lesson_reflections')
        .select('question_id, response')
        .eq('user_id', user.id)
        .eq('lesson_id', lessonId);

      if (error) throw error;

      const reflections: Record<string, string> = {};
      data?.forEach(item => {
        reflections[item.question_id] = item.response;
      });
      
      return reflections;
    } catch (error) {
      console.error('Error fetching reflections:', error);
      return {};
    }
  };

  return {
    completedLessons,
    loading,
    markLessonComplete,
    saveReflection,
    getReflections,
    isLessonComplete: (lessonId: number) => completedLessons.includes(lessonId),
  };
};
