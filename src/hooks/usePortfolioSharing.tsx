import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PortfolioShare {
  id: string;
  portfolio_id: string;
  share_token: string;
  is_active: boolean;
  created_at: string;
  expires_at: string;
  view_count: number;
}

export const usePortfolioSharing = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const createPortfolioShare = async (
    portfolioId: string, 
    teacherCollection?: string, 
    notes?: string
  ): Promise<string | null> => {
    setLoading(true);
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Check for existing active share for this user's entire portfolio
      const { data: existingShare } = await supabase
        .from('portfolio_shares')
        .select('share_token')
        .eq('user_id', user.id)
        .is('portfolio_id', null) // Looking for portfolio-level shares
        .eq('is_active', true)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      let shareToken: string;

      if (existingShare) {
        shareToken = existingShare.share_token;
        
        // Update with teacher collection and notes if provided
        if (teacherCollection || notes) {
          await supabase
            .from('portfolio_shares')
            .update({
              teacher_collection: teacherCollection,
              notes: notes
            })
            .eq('share_token', shareToken);
        }
      } else {
        // Create new share for entire portfolio - the trigger will generate the share_token
        const { data, error } = await supabase
          .from('portfolio_shares')
          .insert({
            portfolio_id: null, // Sharing entire portfolio, not a specific item
            user_id: user.id,
            teacher_collection: teacherCollection,
            notes: notes
          } as any)
          .select('share_token')
          .single();

        if (error) throw error;
        shareToken = data.share_token;
      }

      const shareUrl = `${window.location.origin}/?portfolio=${shareToken}`;
      
      await navigator.clipboard.writeText(shareUrl);
      
      toast({
        title: "Portfolio Link Copied! 📁",
        description: teacherCollection 
          ? `Portfolio shared with ${teacherCollection}` 
          : "Share this link with teachers, colleges, and employers.",
      });

      return shareToken;
    } catch (error) {
      console.error('Error creating portfolio share:', error);
      toast({
        title: "Error",
        description: "Failed to create share link. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const shareWithTeacher = async (portfolioId: string, teacherEmail: string, message?: string): Promise<boolean> => {
    try {
      const shareToken = await createPortfolioShare(portfolioId, teacherEmail, message);
      if (shareToken) {
        toast({
          title: "Shared with Teacher! 👩‍🏫",
          description: `Portfolio shared with ${teacherEmail}`,
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error sharing with teacher:', error);
      toast({
        title: "Error",
        description: "Failed to share with teacher. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const getSharedPortfolio = async (shareToken: string) => {
    try {
      const { data, error } = await supabase
        .rpc('get_portfolio_by_share_token', { share_token_param: shareToken });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching shared portfolio:', error);
      return null;
    }
  };

  const deactivateShare = async (shareId: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('portfolio_shares')
        .update({ is_active: false })
        .eq('id', shareId);

      if (error) throw error;

      toast({
        title: "Share Link Deactivated",
        description: "The portfolio share link has been deactivated.",
      });
    } catch (error) {
      console.error('Error deactivating share:', error);
      toast({
        title: "Error",
        description: "Failed to deactivate share link.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getUserShares = async () => {
    try {
      const { data, error } = await supabase
        .from('portfolio_shares')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as PortfolioShare[];
    } catch (error) {
      console.error('Error fetching user shares:', error);
      return [];
    }
  };

  return {
    createPortfolioShare,
    shareWithTeacher,
    getSharedPortfolio,
    deactivateShare,
    getUserShares,
    loading
  };
};