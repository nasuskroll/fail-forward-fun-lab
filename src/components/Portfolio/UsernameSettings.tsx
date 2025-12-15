import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Link2, Check, AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const UsernameSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const fetchCurrentUsername = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single();

      if (data?.username) {
        setCurrentUsername(data.username);
        setUsername(data.username);
      }
    };

    fetchCurrentUsername();
  }, [user]);

  const checkAvailability = async (value: string) => {
    if (!value || value === currentUsername) {
      setAvailable(null);
      return;
    }

    // Validate format: lowercase alphanumeric and hyphens only
    if (!/^[a-z0-9-]+$/.test(value)) {
      setAvailable(false);
      return;
    }

    setChecking(true);
    try {
      const { data, error } = await supabase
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
    
    // Debounce check
    const timer = setTimeout(() => checkAvailability(formatted), 500);
    return () => clearTimeout(timer);
  };

  const handleSave = async () => {
    if (!user || !username || available === false) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ username: username.toLowerCase() })
        .eq('id', user.id);

      if (error) throw error;

      setCurrentUsername(username);
      toast({
        title: "Portfolio URL Updated! 🎉",
        description: `Your portfolio is now available at: ${window.location.origin}/portfolio/${username}`,
      });
    } catch (error: any) {
      console.error('Error updating username:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update username",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const portfolioUrl = currentUsername 
    ? `${window.location.origin}/portfolio/${currentUsername}`
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 className="h-5 w-5" />
          Your Portfolio URL
        </CardTitle>
        <CardDescription>
          Create a permanent, shareable link to your portfolio
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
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
              {!checking && available === true && username !== currentUsername && (
                <Check className="h-4 w-4 absolute right-3 top-3 text-success" />
              )}
              {!checking && available === false && (
                <AlertCircle className="h-4 w-4 absolute right-3 top-3 text-destructive" />
              )}
            </div>
            <Button
              onClick={handleSave}
              disabled={loading || !username || available === false || username === currentUsername}
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Only lowercase letters, numbers, and hyphens allowed
          </p>
        </div>

        {portfolioUrl && (
          <Alert>
            <Link2 className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <div className="font-medium">Your Portfolio URL:</div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-2 bg-muted rounded text-sm break-all">
                    {portfolioUrl}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(portfolioUrl);
                      toast({
                        title: "Copied!",
                        description: "Portfolio URL copied to clipboard",
                      });
                    }}
                  >
                    Copy
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Use the Share button in your portfolio to get submission instructions
                </p>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {available === false && username !== currentUsername && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This username is not available or invalid
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};
