import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Camera, Video, FileText, CheckCircle } from "lucide-react";
import { useEvidenceTracking } from "@/hooks/useEvidenceTracking";

const evidenceTypeConfig = {
  photo: {
    label: "Photo Journals",
    icon: Camera,
    color: "text-blue-500",
    bgColor: "bg-blue-500/20"
  },
  video: {
    label: "Video Documentation",
    icon: Video,
    color: "text-purple-500",
    bgColor: "bg-purple-500/20"
  },
  written: {
    label: "Written Reports",
    icon: FileText,
    color: "text-green-500",
    bgColor: "bg-green-500/20"
  },
  social: {
    label: "Social Media Posts",
    icon: Camera,
    color: "text-pink-500",
    bgColor: "bg-pink-500/20"
  },
  free: {
    label: "Free Choice",
    icon: FileText,
    color: "text-orange-500",
    bgColor: "bg-orange-500/20"
  }
};

export const EvidenceTracker = () => {
  const { getEvidenceProgress, loading } = useEvidenceTracking();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Evidence Type Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const evidenceProgress = getEvidenceProgress;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          Evidence Type Requirements
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Use each evidence type at least 3 times throughout the course
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(evidenceProgress).map(([type, progress]) => {
          const config = evidenceTypeConfig[type as keyof typeof evidenceTypeConfig];
          const IconComponent = config.icon;
          const progressData = progress as { count: number; required: number; percentage: number; };
          const isCompleted = progressData.count >= progressData.required;

          return (
            <div key={type} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded ${config.bgColor}`}>
                    <IconComponent className={`h-4 w-4 ${config.color}`} />
                  </div>
                  <span className="font-medium">{config.label}</span>
                  {isCompleted && (
                    <Badge variant="secondary" className="text-xs">
                      ✓ Complete
                    </Badge>
                  )}
                </div>
                <span className="text-sm text-muted-foreground">
                  {progressData.count} / {progressData.required}
                </span>
              </div>
              <Progress 
                value={progressData.percentage} 
                className="h-2"
                // Apply color styling based on completion
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};