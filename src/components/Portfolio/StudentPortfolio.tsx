import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePortfolio } from "@/hooks/usePortfolio";
import { Folder, Star, Calendar, Trophy, BookOpen, Target } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const StudentPortfolio = () => {
  const { portfolioItems, loading, toggleFeatured } = usePortfolio();
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'challenge':
        return Target;
      case 'lesson':
        return BookOpen;
      default:
        return Trophy;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'challenge':
        return 'success';
      case 'lesson':
        return 'primary';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading your portfolio...</p>
      </div>
    );
  }

  if (portfolioItems.length === 0) {
    return (
      <div className="text-center p-8">
        <Folder className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold mb-2">Your Portfolio is Empty</h3>
        <p className="text-muted-foreground">
          Complete challenges and lessons to start building your portfolio!
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolioItems.map((item) => {
          const CategoryIcon = getCategoryIcon(item.category);
          
          return (
            <Card 
              key={item.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                item.is_featured ? 'ring-2 ring-yellow-400' : ''
              }`}
              onClick={() => setSelectedItem(item)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <CategoryIcon className="h-5 w-5" />
                    <Badge variant={getCategoryColor(item.category) as any}>
                      {item.category}
                    </Badge>
                  </div>
                  {item.is_featured && (
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  )}
                </div>
                <CardTitle className="text-lg">{item.title}</CardTitle>
                {item.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>
                )}
              </CardHeader>
              
              <CardContent>
                {item.image_url && (
                  <div className="mb-3">
                    <img 
                      src={item.image_url} 
                      alt={item.title}
                      className="w-full h-32 object-cover rounded border"
                    />
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Portfolio Item Detail Modal */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-2xl">
          {selectedItem && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <DialogTitle>{selectedItem.title}</DialogTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleFeatured(selectedItem.id, !selectedItem.is_featured)}
                  >
                    <Star className={`h-4 w-4 mr-1 ${
                      selectedItem.is_featured ? 'text-yellow-500 fill-yellow-500' : ''
                    }`} />
                    {selectedItem.is_featured ? 'Unfeature' : 'Feature'}
                  </Button>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant={getCategoryColor(selectedItem.category) as any}>
                    {selectedItem.category}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(selectedItem.created_at), { addSuffix: true })}
                  </span>
                </div>

                {selectedItem.description && (
                  <div>
                    <h4 className="font-medium mb-2">Description</h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {selectedItem.description}
                    </p>
                  </div>
                )}

                {selectedItem.image_url && (
                  <div>
                    <h4 className="font-medium mb-2">Documentation</h4>
                    <img 
                      src={selectedItem.image_url} 
                      alt={selectedItem.title}
                      className="w-full max-h-96 object-contain rounded border"
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};