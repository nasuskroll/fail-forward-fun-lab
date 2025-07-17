import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Eye, Share2, Calendar, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

interface PortfolioCardProps {
  id: string;
  title: string;
  category: string;
  evidenceType: "video" | "photo" | "social" | "written";
  evidenceUrl?: string;
  reflection: string;
  completedAt: string;
  likes: number;
  views: number;
  isOwner: boolean;
  userAvatar?: string;
  userName: string;
  className?: string;
}

const categoryColors = {
  "Sales & ROI": "bg-success/20 text-success border-success/30",
  "Social Media": "bg-primary/20 text-primary border-primary/30",
  "Networking": "bg-secondary/20 text-secondary border-secondary/30",
  "Creativity": "bg-warning/20 text-warning border-warning/30",
};

const evidenceIcons = {
  video: "🎥",
  photo: "📸",
  social: "📱",
  written: "✍️",
};

export const PortfolioCard = ({
  id,
  title,
  category,
  evidenceType,
  evidenceUrl,
  reflection,
  completedAt,
  likes,
  views,
  isOwner,
  userAvatar,
  userName,
  className
}: PortfolioCardProps) => {
  const handleLike = () => {
    // TODO: Implement like functionality
  };

  const handleShare = () => {
    // TODO: Implement share functionality
  };

  return (
    <Card className={cn("hover:shadow-lg transition-all duration-300", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={userAvatar} />
              <AvatarFallback>{userName[0]}</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{userName}</span>
          </div>
          <Badge variant="outline" className={cn("text-xs", categoryColors[category as keyof typeof categoryColors])}>
            {category}
          </Badge>
        </div>
        
        <CardTitle className="text-lg flex items-center gap-2">
          <span className="text-xl">{evidenceIcons[evidenceType]}</span>
          {title}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {evidenceUrl && (
          <div className="rounded-lg bg-muted/50 p-4 border border-border/50">
            <div className="text-sm text-muted-foreground mb-2">Evidence:</div>
            <div className="text-sm">{evidenceUrl}</div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-sm font-medium text-muted-foreground">Reflection:</div>
          <p className="text-sm leading-relaxed">{reflection}</p>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(completedAt).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-1">
            <Trophy className="h-4 w-4" />
            Challenge Complete
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              {likes}
            </div>
            <div className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              {views}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className="hover:text-red-500"
            >
              <Heart className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};