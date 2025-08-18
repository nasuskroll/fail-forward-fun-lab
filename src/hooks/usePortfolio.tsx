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
  submission_files?: string[];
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
  }, [user?.id]); // Use user.id instead of user object to prevent unnecessary re-renders

  const fetchPortfolioItems = async (userId?: string) => {
    try {
      setLoading(true);
      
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
        reflection,
        submission_images
      `);
      
      if (userId) {
        query = query.eq('user_id', userId);
      } else if (user) {
        query = query.eq('user_id', user.id);
      }
      
      const { data, error } = await query
        .order('created_at', { ascending: false })
        .limit(50);
        
      if (error) throw error;
      
      // Filter out items with corrupted submission_images data
      const cleanData = (data || []).filter(item => {
        if (item.submission_images) {
          try {
            // If it's already an array, keep it
            if (Array.isArray(item.submission_images)) {
              return true;
            }
            // If it's a string, try to parse it
            if (typeof item.submission_images === 'string') {
              JSON.parse(item.submission_images);
            }
            return true;
          } catch (e) {
            console.warn('Filtering out portfolio item with corrupted submission_images:', item.id);
            return false;
          }
        }
        return true;
      });
      
      console.log('Fetched portfolio items:', cleanData?.length || 0, 'items');
      setPortfolioItems(cleanData);
    } catch (error) {
      console.error('Error fetching portfolio items:', error);
      toast({
        title: "Error loading portfolio",
        description: "Please try refreshing the page.",
        variant: "destructive",
      });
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
      // Check if this challenge is already in portfolio
      if (challengeId) {
        const { data: existing } = await supabase
          .from('portfolios')
          .select('id, submission_images')
          .eq('user_id', user.id)
          .eq('challenge_id', challengeId);
        
        if (existing && existing.length > 0) {
          // Update existing portfolio item with new submission images if they're provided
          if (submissionImages && submissionImages.length > 0) {
            const { error: updateError } = await supabase
              .from('portfolios')
              .update({
                description,
                image_url: imageUrl || submissionImages[0],
                evidence_type: evidenceType,
                submission_images: submissionImages,
                reflection: reflection,
                updated_at: new Date().toISOString()
              })
              .eq('id', existing[0].id);
            
            if (updateError) throw updateError;
            
            console.log('Updated existing portfolio item for challenge:', challengeId);
            await fetchPortfolioItems();
            return true;
          }
          console.log('Portfolio item already exists for challenge:', challengeId);
          return true; // Already exists, return success
        }
      }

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

  const syncPortfolioFromChallenges = async () => {
    if (!user) return;

    try {
      console.log('Starting portfolio sync...');
      
      // Get all challenge completions with optimized query
      const { data: completions, error: completionsError } = await supabase
        .from('challenge_completions')
        .select('challenge_id, submission_text, reflection, evidence_type, challenge_category, submission_images')
        .eq('user_id', user.id)
        .limit(100); // Limit to prevent timeout

      if (completionsError) {
        console.error('Error fetching completions:', completionsError);
        throw completionsError;
      }

      console.log('Found completions:', completions?.length || 0, completions);

      // Get existing portfolio items
      const { data: existing, error: existingError } = await supabase
        .from('portfolios')
        .select('id, challenge_id, submission_images')
        .eq('user_id', user.id)
        .not('challenge_id', 'is', null);

      if (existingError) {
        console.error('Error fetching existing portfolio:', existingError);
        throw existingError;
      }

      console.log('Found existing portfolio items:', existing?.length || 0, existing);

      if (!completions || completions.length === 0) {
        toast({
          title: "No Completions Found",
          description: "No challenge completions found to sync.",
          variant: "destructive",
        });
        return;
      }

      const existingChallengeIds = existing?.map(item => item.challenge_id) || [];
      const challengeTitles: Record<number, string> = {
        1: "Turn $20 into $200 in 1 Hour",
        2: "Sell Lemonade & Then the Empty Cups", 
        3: "Trade a paperclip up as many times as possible within an hour",
        4: "Barter a pack of Starburst for a full breakfast",
        5: "Collect as many food donations as possible in an hour and host a party",
        6: "Sell an item you own but no longer use, documenting how price negotiation played a role",
        7: "Buy a thrift store item and resell it for a profit within 24 hours",
        9: "Partner with a local business to sell their product on commission",
        11: "Try to get people to donate to a cause of your choice using only your pitch",
        13: "Post content daily for a week, analyzing engagement and making data-driven adjustments",
        14: "Attempt to get a verified celebrity to respond to your social media post in an hour",
        15: "Create a viral challenge and get as many people as possible to participate",
        26: "Challenge 26",
        27: "Negotiate a discount at a store and document the experience",
        32: "Find a mentor and document a 15-minute conversation with them about entrepreneurship",
        39: "Create a humorous fake product and make a commercial for it",
        40: "Build a mini escape room experience using items from your house"
      };

      let updatedCount = 0;
      let addedCount = 0;

      // Update existing portfolio items with missing submission images
      for (const portfolioItem of existing || []) {
        const completion = completions.find(c => c.challenge_id === portfolioItem.challenge_id);
        if (completion && completion.submission_images && completion.submission_images.length > 0) {
          // Check if portfolio item is missing submission images
          if (!portfolioItem.submission_images || portfolioItem.submission_images.length === 0) {
            const { error } = await supabase
              .from('portfolios')
              .update({ 
                submission_images: completion.submission_images,
                image_url: completion.submission_images[0]
              })
              .eq('id', portfolioItem.id)
              .eq('user_id', user.id);
            
            if (!error) {
              updatedCount++;
            }
          }
        }
      }

      // Add missing portfolio items
      for (const completion of completions) {
        if (!existingChallengeIds.includes(completion.challenge_id)) {
          const title = challengeTitles[completion.challenge_id] || `Challenge ${completion.challenge_id}`;
          const success = await addToPortfolio(
            title,
            completion.submission_text || '',
            completion.submission_images?.[0],
            'challenge',
            completion.challenge_id,
            undefined,
            completion.evidence_type,
            completion.submission_images,
            completion.reflection
          );
          if (success) {
            addedCount++;
          }
        }
      }

      toast({
        title: "Portfolio Synced! 📁",
        description: `Updated ${updatedCount} existing items and added ${addedCount} new items to your portfolio.`,
      });
      
      // Refresh the portfolio after sync
      await fetchPortfolioItems();
    } catch (error) {
      console.error('Error syncing portfolio:', error);
    }
  };

  return {
    portfolioItems,
    loading,
    addToPortfolio,
    toggleFeatured,
    deletePortfolioItem,
    fetchPortfolioItems,
    syncPortfolioFromChallenges,
  };
};