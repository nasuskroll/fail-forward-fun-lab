import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface PortfolioItem {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  image_url?: string;
  category: string;
  challenge_id?: number;
  lesson_id?: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  evidence_type?: string;
  submission_images?: string[];
  reflection?: string;
}

export const usePortfolio = () => {
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchPortfolioItems();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchPortfolioItems = async (userId?: string) => {
    const retryOperation = async (operation: () => Promise<any>, maxRetries = 3) => {
      for (let i = 0; i < maxRetries; i++) {
        try {
          return await operation();
        } catch (error: any) {
          if (i === maxRetries - 1 || !error.code || error.code !== '57014') {
            throw error;
          }
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    };

    try {
      const result = await retryOperation(async () => {
        let query = supabase.from('portfolios').select(`
          id,
          user_id,
          title,
          description,
          image_url,
          category,
          challenge_id,
          lesson_id,
          is_featured,
          created_at,
          updated_at,
          evidence_type,
          reflection
        `);
        
        if (userId) {
          query = query.eq('user_id', userId);
        } else if (user) {
          query = query.eq('user_id', user.id);
        }
        
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data;
      });

      setPortfolioItems(result || []);
    } catch (error) {
      console.error('Error fetching portfolio items:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToPortfolio = async (
    title: string,
    description: string,
    imageUrl?: string,
    category: string = 'challenge',
    challengeId?: number,
    lessonId?: number,
    evidenceType?: string,
    submissionImages?: string[],
    reflection?: string
  ) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to add to portfolio.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('portfolios')
        .insert({
          user_id: user.id,
          title,
          description,
          image_url: imageUrl || (submissionImages && submissionImages.length > 0 ? submissionImages[0] : undefined),
          category,
          challenge_id: challengeId,
          lesson_id: lessonId,
          evidence_type: evidenceType,
          submission_images: submissionImages,
          reflection: reflection,
        });

      if (error) throw error;

      toast({
        title: "Added to Portfolio! 📁",
        description: "Your work has been added to your portfolio.",
      });
      
      await fetchPortfolioItems();
      return true;
    } catch (error) {
      console.error('Error adding to portfolio:', error);
      toast({
        title: "Error",
        description: "Failed to add to portfolio. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const toggleFeatured = async (portfolioId: string, isFeatured: boolean) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('portfolios')
        .update({ is_featured: isFeatured })
        .eq('id', portfolioId)
        .eq('user_id', user.id);

      if (error) throw error;

      await fetchPortfolioItems();
      return true;
    } catch (error) {
      console.error('Error updating featured status:', error);
      return false;
    }
  };

  const deletePortfolioItem = async (portfolioId: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('portfolios')
        .delete()
        .eq('id', portfolioId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Removed from Portfolio",
        description: "Item has been removed from your portfolio.",
      });
      
      await fetchPortfolioItems();
      return true;
    } catch (error) {
      console.error('Error deleting portfolio item:', error);
      toast({
        title: "Error",
        description: "Failed to remove item. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    portfolioItems,
    loading,
    addToPortfolio,
    toggleFeatured,
    deletePortfolioItem,
    fetchPortfolioItems,
  };
};