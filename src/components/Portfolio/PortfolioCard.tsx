import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Eye, Share2, Calendar, Trophy, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface PortfolioCardProps {
  id: string;
  title: string;
  category: string;
  evidenceType: "video" | "photo" | "social" | "written";
  evidenceUrl?: string;
  submission_images?: string[];
  submission_files?: string[];
  submissionFiles?: string[]; // Keep for backward compatibility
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
  submission_images,
  submission_files,
  submissionFiles,
  reflection,
  completedAt,
  likes,
  views,
  isOwner,
  userAvatar,
  userName,
  className
}: PortfolioCardProps) => {
  const [showEvidence, setShowEvidence] = useState(false);
  
  // Use both submission_images and submission_files, prioritizing submission_files
  const evidenceFiles = submission_files || submission_images || submissionFiles || [];
  
  // Debug logging
  console.log('Portfolio card data:', { 
    submission_images,
    submission_files,
    submissionFiles, 
    evidenceFiles,
    evidenceUrl, 
    evidenceType, 
    hasEvidence: (evidenceFiles && evidenceFiles.length > 0) || evidenceUrl 
  });
  
  const handleLike = () => {
    // TODO: Implement like functionality
  };

  const handleShare = () => {
    // TODO: Implement share functionality
  };

  const hasEvidence = (evidenceFiles && evidenceFiles.length > 0) || evidenceUrl;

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
        
        {hasEvidence && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowEvidence(!showEvidence)}
            className="w-fit mt-2 text-xs"
          >
            <span className="text-lg mr-2">{evidenceIcons[evidenceType]}</span>
            View Evidence ({evidenceType})
            {showEvidence ? (
              <ChevronUp className="ml-2 h-3 w-3" />
            ) : (
              <ChevronDown className="ml-2 h-3 w-3" />
            )}
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {showEvidence && evidenceFiles && evidenceFiles.length > 0 && (
          <div className="rounded-lg bg-muted/50 p-4 border border-border/50">
            <div className="text-sm text-muted-foreground mb-2">Evidence Files:</div>
            <div className="grid grid-cols-2 gap-2">
              {evidenceFiles.slice(0, 4).map((fileUrl, index) => {
                // Check if it's a video file by URL extension or evidence type
                const isVideo = evidenceType === 'video' || 
                               fileUrl.includes('.mp4') || 
                               fileUrl.includes('.mov') || 
                               fileUrl.includes('.avi') || 
                               fileUrl.includes('.webm') ||
                               fileUrl.startsWith('data:video/');
                               
                const isDocument = fileUrl.includes('.pdf') || 
                                  fileUrl.includes('.doc') || 
                                  fileUrl.includes('.docx') ||
                                  fileUrl.startsWith('data:application/');
                
                if (isVideo) {
                  return (
                    <video 
                      key={index}
                      src={fileUrl}
                      className="w-full h-20 object-cover rounded border"
                      controls
                      preload="metadata"
                    />
                  );
                } else if (isDocument) {
                  return (
                    <div 
                      key={index}
                      className="w-full h-20 rounded border bg-blue-50 flex flex-col items-center justify-center cursor-pointer"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = fileUrl;
                        link.download = `document-${index + 1}`;
                        link.click();
                      }}
                    >
                      <span className="text-xs">📄 Document</span>
                    </div>
                  );
                }
                return (
                  <img 
                    key={index}
                    src={fileUrl} 
                    alt={`Evidence ${index + 1}`}
                    className="w-full h-20 object-cover rounded border"
                  />
                );
              })}
            </div>
            {evidenceFiles.length > 4 && (
              <p className="text-xs text-muted-foreground mt-2">
                +{evidenceFiles.length - 4} more files
              </p>
            )}
          </div>
        )}
        {showEvidence && evidenceUrl && !evidenceFiles?.length && (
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