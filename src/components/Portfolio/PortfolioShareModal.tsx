import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Link2, Check, ChevronDown, ChevronUp, ExternalLink, AlertCircle } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface PortfolioShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portfolioId?: string;
}

export const PortfolioShareModal = ({ open, onOpenChange }: PortfolioShareModalProps) => {
  const [username, setUsername] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [classroomOpen, setClassroomOpen] = useState(false);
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
      setCopied(false);
    }
  }, [open]);

  const portfolioUrl = username ? `${window.location.origin}/portfolio/${username}` : null;

  const handleCopyLink = () => {
    if (!portfolioUrl) {
      toast({
        title: "Username Required",
        description: "Please set a username in your portfolio settings first.",
        variant: "destructive",
      });
      return;
    }

    navigator.clipboard.writeText(portfolioUrl);
    setCopied(true);
    toast({
      title: "Link Copied!",
      description: "Paste this link into your Canvas assignment or share it with your teacher.",
    });
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <ExternalLink className="h-5 w-5 text-primary" />
            Share Your Portfolio
          </DialogTitle>
          <DialogDescription>
            Copy your portfolio link to submit for grading
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* No username warning */}
          {!username && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Set a username in your portfolio settings to enable sharing.
              </AlertDescription>
            </Alert>
          )}

          {/* Primary Action - Copy Link */}
          <div className="space-y-3">
            {portfolioUrl && (
              <div className="px-3 py-2 bg-muted/30 rounded-md text-sm break-all text-center">
                {portfolioUrl}
              </div>
            )}
            <Button
              onClick={handleCopyLink}
              disabled={!username}
              className="w-full h-12 text-base"
              size="lg"
            >
              {copied ? (
                <>
                  <Check className="h-5 w-5 mr-2" />
                  Link Copied!
                </>
              ) : (
                <>
                  <Link2 className="h-5 w-5 mr-2" />
                  Copy Portfolio Link
                </>
              )}
            </Button>
            
            {copied && (
              <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
                <p className="font-medium text-foreground mb-1">Now paste your link:</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Into your Canvas assignment</li>
                  <li>In Google Classroom</li>
                  <li>Or email to your teacher</li>
                </ul>
              </div>
            )}
          </div>

          {/* LMS Guides */}
          <div className="space-y-2">
            <Collapsible open={canvasOpen} onOpenChange={setCanvasOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-sm font-medium">
                <span>How to submit in Canvas</span>
                {canvasOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-2 px-3">
                <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                  <li>Open your assignment in Canvas</li>
                  <li>Click <span className="font-medium text-foreground">"Submit Assignment"</span></li>
                  <li>Choose <span className="font-medium text-foreground">"Website URL"</span> as submission type</li>
                  <li>Paste your portfolio link</li>
                  <li>Click Submit</li>
                </ol>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible open={classroomOpen} onOpenChange={setClassroomOpen}>
              <CollapsibleTrigger className="flex items-center justify-between w-full p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors text-sm font-medium">
                <span>How to submit in Google Classroom</span>
                {classroomOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-2 px-3">
                <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                  <li>Open the assignment</li>
                  <li>Click <span className="font-medium text-foreground">"Add or create"</span> → <span className="font-medium text-foreground">"Link"</span></li>
                  <li>Paste your portfolio link</li>
                  <li>Click <span className="font-medium text-foreground">"Turn in"</span></li>
                </ol>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
