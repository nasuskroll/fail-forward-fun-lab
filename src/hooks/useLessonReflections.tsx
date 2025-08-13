import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface LessonReflection {
  id: string;
  user_id: string;
  lesson_id: number;
  question_id: string;
  response: string;
  submitted_at: string;
  updated_at: string;
}

export const useLessonReflections = () => {
  const [reflections, setReflections] = useState<LessonReflection[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchReflections();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchReflections = async (userId?: string) => {
    try {
      let query = supabase.from('lesson_reflections').select('*');
      
      if (userId) {
        query = query.eq('user_id', userId);
      } else if (user) {
        query = query.eq('user_id', user.id);
      }
      
      const { data, error } = await query.order('submitted_at', { ascending: false });

      if (error) throw error;

      setReflections(data || []);
    } catch (error) {
      console.error('Error fetching lesson reflections:', error);
    } finally {
      setLoading(false);
    }
  };

  const getReflectionsByLesson = (lessonId: number): Record<string, string> => {
    const lessonReflections = reflections.filter(r => r.lesson_id === lessonId);
    const responses: Record<string, string> = {};
    
    lessonReflections.forEach(r => {
      responses[r.question_id] = r.response;
    });
    
    return responses;
  };

  const getGroupedReflections = () => {
    const grouped: Record<number, Record<string, string>> = {};
    
    reflections.forEach(reflection => {
      if (!grouped[reflection.lesson_id]) {
        grouped[reflection.lesson_id] = {};
      }
      grouped[reflection.lesson_id][reflection.question_id] = reflection.response;
    });
    
    return grouped;
  };

  return {
    reflections,
    loading,
    fetchReflections,
    getReflectionsByLesson,
    getGroupedReflections,
  };
};