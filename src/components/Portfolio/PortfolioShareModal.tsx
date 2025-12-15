import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Link2, Check, ChevronDown, ChevronUp, ExternalLink, Loader2, AlertCircle } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface PortfolioShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portfolioId?: string;
}

export const PortfolioShareModal = ({ open, onOpenChange }: PortfolioShareModalProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [username, setUsername] = useState('');
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [classroomOpen, setClassroomOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchUsername = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .maybeSingle();

      if (data?.username) {
        setCurrentUsername(data.username);
        setUsername(data.username);
      }
    };

    if (open) {
      fetchUsername();
      setCopied(false);
      setAvailable(null);
    }
  }, [open, user]);

  const checkAvailability = async (value: string) => {
    if (!value || value === currentUsername) {
      setAvailable(null);
      return;
    }

    if (!/^[a-z0-9-]+$/.test(value)) {
      setAvailable(false);
      return;
    }

    setChecking(true);
    try {
      const { data } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', value.toLowerCase())
        .maybeSingle();

      setAvailable(!data);
    } catch (err) {
      console.error('Error checking username:', err);
      setAvailable(false);
    } finally {
      setChecking(false);
    }
  };

  const handleUsernameChange = (value: string) => {
    const formatted = value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setUsername(formatted);
    setAvailable(null);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(() => checkAvailability(formatted), 500);
  };

  const handleSaveUsername = async () => {
    if (!user || !username || available === false) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ username: username.toLowerCase() })
        .eq('id', user.id);

      if (error) throw error;

      setCurrentUsername(username);
      setAvailable(null);
      toast({
        title: "Username Saved!",
        description: "Your portfolio link is ready to share.",
      });
    } catch (error: any) {
      console.error('Error updating username:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save username",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const portfolioUrl = currentUsername ? `${window.location.origin}/portfolio/${currentUsername}` : null;

  const handleCopyLink = () => {
    if (!portfolioUrl) return;

    navigator.clipboard.writeText(portfolioUrl);
    setCopied(true);
    toast({
      title: "Link Copied!",
      description: "Paste this link into your Canvas assignment or share it with your teacher.",
    });
    setTimeout(() => setCopied(false), 3000);
  };

  const needsUsername = !currentUsername;
  const usernameChanged = username !== currentUsername && username.length > 0;
  const canSave = usernameChanged && available === true && !saving;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <ExternalLink className="h-5 w-5 text-primary" />
            Share Your Portfolio
          </DialogTitle>
          <DialogDescription>
            {needsUsername ? "Create a username to get your shareable link" : "Copy your portfolio link to submit for grading"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Username creation/edit section */}
          {needsUsername ? (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="username">Choose a Username</Label>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      placeholder="your-username"
                      className="pr-10"
                    />
                    {checking && (
                      <Loader2 className="h-4 w-4 animate-spin absolute right-3 top-3 text-muted-foreground" />
                    )}
                    {!checking && available === true && (
                      <Check className="h-4 w-4 absolute right-3 top-3 text-green-600" />
                    )}
                    {!checking && available === false && (
                      <AlertCircle className="h-4 w-4 absolute right-3 top-3 text-destructive" />
                    )}
                  </div>
                  <Button
                    onClick={handleSaveUsername}
                    disabled={!canSave}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Only lowercase letters, numbers, and hyphens allowed
                </p>
              </div>
              
              {available === false && username.length > 0 && (
                <div className="text-sm text-destructive">
                  Username is not available or invalid
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Portfolio URL display and copy */}
              <div className="space-y-3">
                <div className="px-3 py-2 bg-muted/30 rounded-md text-sm break-all text-center">
                  {portfolioUrl}
                </div>
                <Button
                  onClick={handleCopyLink}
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
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
