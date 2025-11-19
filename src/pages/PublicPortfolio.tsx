import { useParams, useNavigate } from 'react-router-dom';
import { usePublicProfile } from '@/hooks/usePublicProfile';
import { StudentPortfolio } from '@/components/Portfolio/StudentPortfolio';
import { Button } from '@/components/ui/button';
import { Target, Home, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const PublicPortfolio = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const { profile, portfolioItems, loading, error, portfolioError } = usePublicProfile(username);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-heading font-bold">Fail Forward™</h1>
                  <p className="text-sm text-muted-foreground">Student Portfolio</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => navigate('/')}>
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
            </div>
          </div>
        </header>
        
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading portfolio...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Target className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-heading font-bold">Fail Forward™</h1>
                  <p className="text-sm text-muted-foreground">Student Portfolio</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => navigate('/')}>
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
            </div>
          </div>
        </header>
        
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Portfolio not found. This username may not exist or the portfolio may be private.
              </AlertDescription>
            </Alert>
            <div className="text-center mt-8">
              <Button onClick={() => navigate('/')}>
                Return to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-heading font-bold">Fail Forward™</h1>
                <p className="text-sm text-muted-foreground">Student Portfolio</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/')}>
              <Home className="h-4 w-4 mr-2" />
              Home
            </Button>
          </div>
        </div>
      </header>
      
      <div className="container mx-auto px-4 py-8">
        {portfolioError && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              We couldn't load this portfolio right now. Please try again later. ({portfolioError})
            </AlertDescription>
          </Alert>
        )}
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">{profile.full_name}'s Portfolio</h2>
          <p className="text-muted-foreground">@{profile.username}</p>
        </div>
        
        <StudentPortfolio 
          sharedUserId={profile.id} 
          isPublicView={true} 
          publicPortfolioItems={portfolioItems}
          publicLoading={loading}
        />
      </div>
    </div>
  );
};

export default PublicPortfolio;
