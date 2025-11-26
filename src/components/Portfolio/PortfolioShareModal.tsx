import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { usePortfolioSharing } from '@/hooks/usePortfolioSharing';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Link2, Share2, User } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface PortfolioShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portfolioId?: string;
}

export const PortfolioShareModal = ({ open, onOpenChange, portfolioId }: PortfolioShareModalProps) => {
  const [username, setUsername] = useState<string | null>(null);
  const [teacherEmail, setTeacherEmail] = useState('');
  const [notes, setNotes] = useState('');
  const { createPortfolioShare, loading } = usePortfolioSharing();
  const { toast } = useToast();

  useEffect(() => {
    const fetchUsername = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single();

      if (data?.username) {
        setUsername(data.username);
      }
    };

    if (open) {
      fetchUsername();
    }
  }, [open]);

  const handleQuickShare = async () => {
    if (!portfolioId) {
      // Create a portfolio entry if needed
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: existingPortfolio } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      const id = existingPortfolio?.id || (await supabase
        .from('portfolios')
        .insert({
          user_id: user.id,
          title: 'My Portfolio',
          category: 'challenge',
        })
        .select('id')
        .single()).data?.id;

      if (!id) return;
      await createPortfolioShare(id);
    } else {
      await createPortfolioShare(portfolioId);
    }
  };

  const handleShareWithTeacher = async () => {
    if (!teacherEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter a teacher's email address.",
        variant: "destructive",
      });
      return;
    }

    if (!portfolioId) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: existingPortfolio } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      const id = existingPortfolio?.id || (await supabase
        .from('portfolios')
        .insert({
          user_id: user.id,
          title: 'My Portfolio',
          category: 'challenge',
        })
        .select('id')
        .single()).data?.id;

      if (!id) return;
      await createPortfolioShare(id, teacherEmail, notes || undefined);
    } else {
      await createPortfolioShare(portfolioId, teacherEmail, notes || undefined);
    }
    
    setTeacherEmail('');
    setNotes('');
  };

  const copyPublicUrl = () => {
    if (!username) {
      toast({
        title: "No Username Set",
        description: "Please set a username in your profile to create a public URL.",
        variant: "destructive",
      });
      return;
    }

    const url = `${window.location.origin}/portfolio/${username}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Public URL Copied! 🔗",
      description: "Your permanent portfolio URL has been copied.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Your Portfolio
          </DialogTitle>
          <DialogDescription>
            Share your portfolio with teachers, colleges, or employers
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Quick Share Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Quick Share</h4>
            <div className="flex gap-2">
              <Button
                onClick={handleQuickShare}
                disabled={loading}
                className="flex-1"
                variant="outline"
              >
                <Link2 className="h-4 w-4 mr-2" />
                Copy Share Link
              </Button>
              <Button
                onClick={copyPublicUrl}
                disabled={!username}
                className="flex-1"
                variant="outline"
              >
                <User className="h-4 w-4 mr-2" />
                Copy Public URL
              </Button>
            </div>
            {!username && (
              <p className="text-xs text-muted-foreground">
                Set a username in your profile to enable public URLs
              </p>
            )}
          </div>

          <Separator />

          {/* Share with Teacher Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Share with a Teacher</h4>
            <div className="space-y-3">
              <div>
                <Label htmlFor="teacher-email">Teacher's Email</Label>
                <Input
                  id="teacher-email"
                  type="email"
                  placeholder="teacher@school.edu"
                  value={teacherEmail}
                  onChange={(e) => setTeacherEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="notes">Message (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Add a note for your teacher..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <Button
                onClick={handleShareWithTeacher}
                disabled={loading || !teacherEmail.trim()}
                className="w-full"
              >
                Share & Copy Link
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
