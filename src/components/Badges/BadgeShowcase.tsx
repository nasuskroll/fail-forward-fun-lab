import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AchievementBadge } from "@/components/AchievementBadge";
import { Trophy, Star, Target, Zap, Users, Heart, Crown, Flame } from "lucide-react";

interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: "trophy" | "star" | "target" | "zap" | "users" | "heart";
  rarity: "common" | "rare" | "epic" | "legendary";
  earned: boolean;
  earnedAt?: string;
  category: string;
  progress?: number;
  maxProgress?: number;
}

const mockBadges: BadgeData[] = [
  {
    id: "first-challenge",
    name: "First Steps",
    description: "Complete your first challenge",
    icon: "star",
    rarity: "common",
    earned: true,
    earnedAt: "2024-01-15T10:00:00Z",
    category: "Milestones"
  },
  {
    id: "sales-master",
    name: "Sales Master",
    description: "Complete 4 Sales & ROI challenges",
    icon: "trophy",
    rarity: "rare",
    earned: true,
    earnedAt: "2024-01-20T14:30:00Z",
    category: "Sales & ROI"
  },
  {
    id: "viral-creator",
    name: "Viral Creator",
    description: "Get 1000+ views on a social media challenge",
    icon: "zap",
    rarity: "epic",
    earned: false,
    category: "Social Media",
    progress: 756,
    maxProgress: 1000
  },
  {
    id: "network-ninja",
    name: "Network Ninja",
    description: "Complete 3 networking challenges",
    icon: "users",
    rarity: "rare",
    earned: false,
    category: "Networking",
    progress: 2,
    maxProgress: 3
  },
  {
    id: "creative-genius",
    name: "Creative Genius",
    description: "Complete 5 creativity challenges with high ratings",
    icon: "heart",
    rarity: "legendary",
    earned: false,
    category: "Creativity",
    progress: 1,
    maxProgress: 5
  },
  {
    id: "fail-forward",
    name: "Fail Forward Champion",
    description: "Document 10 meaningful failures and learnings",
    icon: "target",
    rarity: "epic",
    earned: false,
    category: "Mindset",
    progress: 7,
    maxProgress: 10
  }
];

export const BadgeShowcase = () => {
  const earnedBadges = mockBadges.filter(badge => badge.earned);
  const unEarnedBadges = mockBadges.filter(badge => !badge.earned);

  const totalBadges = mockBadges.length;
  const completionRate = (earnedBadges.length / totalBadges) * 100;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-warning" />
            Badge Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Overall Progress</span>
              <Badge variant="outline">{earnedBadges.length}/{totalBadges}</Badge>
            </div>
            <Progress value={completionRate} className="h-2" />
            <div className="text-sm text-muted-foreground">
              {completionRate.toFixed(0)}% complete
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Flame className="h-5 w-5 text-primary" />
          Earned Badges ({earnedBadges.length})
        </h3>
        <div className="grid gap-3">
          {earnedBadges.map((badge) => (
            <AchievementBadge
              key={badge.id}
              name={badge.name}
              description={badge.description}
              earned={badge.earned}
              icon={badge.icon}
              rarity={badge.rarity}
            />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Target className="h-5 w-5 text-muted-foreground" />
          Available Badges ({unEarnedBadges.length})
        </h3>
        <div className="grid gap-3">
          {unEarnedBadges.map((badge) => (
            <div key={badge.id} className="space-y-2">
              <AchievementBadge
                name={badge.name}
                description={badge.description}
                earned={badge.earned}
                icon={badge.icon}
                rarity={badge.rarity}
              />
              {badge.progress && badge.maxProgress && (
                <div className="ml-14 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{badge.progress}/{badge.maxProgress}</span>
                  </div>
                  <Progress 
                    value={(badge.progress / badge.maxProgress) * 100} 
                    className="h-1"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};