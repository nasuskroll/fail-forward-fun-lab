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

  const createPortfolioShare = async (portfolioId: string): Promise<string | null> => {
    setLoading(true);
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('portfolio_shares')
        .insert({
          portfolio_id: portfolioId,
          user_id: user.id
        })
        .select('share_token')
        .single();

      if (error) throw error;

      const shareUrl = `${window.location.origin}/?portfolio=${data.share_token}`;
      
      await navigator.clipboard.writeText(shareUrl);
      
      toast({
        title: "Portfolio Link Copied!",
        description: "Share this link with colleges and employers.",
      });

      return data.share_token;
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
    getSharedPortfolio,
    deactivateShare,
    getUserShares,
    loading
  };
};