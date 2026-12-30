import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useOptimizedUserData } from '@/hooks/useOptimizedUserData';
import { useStudentDemo } from '@/contexts/StudentDemoContext';
import { demoCompletedLessons, demoReflections } from '@/lib/studentDemo';

export const useLessonProgress = () => {
  const { completedLessons, loading, refreshData } = useOptimizedUserData();
  const { user } = useAuth();
  const { toast } = useToast();
  const isDemo = useStudentDemo();

  // Remove redundant data fetching since it's handled by useOptimizedUserData

  const markLessonComplete = async (lessonId: number) => {
    if (isDemo) return false;
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to track your progress.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { data, error } = await supabase
        .rpc('complete_lesson', { lesson_id_param: lessonId });

      if (error) throw error;
      if (data !== true) throw new Error('Lesson completion was not verified');

      // Refresh user data to update completed lessons
      refreshData();
      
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
    if (isDemo) return false;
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
    if (isDemo) return demoReflections[lessonId] || {};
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
    completedLessons: isDemo ? demoCompletedLessons : completedLessons,
    loading: isDemo ? false : loading,
    markLessonComplete,
    saveReflection,
    getReflections,
    isLessonComplete: (lessonId: number) => (isDemo ? demoCompletedLessons : completedLessons).includes(lessonId),
  };
};