import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Trophy, Star, Target, Zap, Users, Heart, Lock } from "lucide-react";

interface AchievementBadgeProps {
  name: string;
  description: string;
  earned: boolean;
  icon?: "trophy" | "star" | "target" | "zap" | "users" | "heart";
  rarity?: "common" | "rare" | "epic" | "legendary";
  className?: string;
}

const iconMap = {
  trophy: Trophy,
  star: Star,
  target: Target,
  zap: Zap,
  users: Users,
  heart: Heart,
};

const rarityColors = {
  common: "bg-success/20 text-success border-success/30",
  rare: "bg-secondary/20 text-secondary border-secondary/30",
  epic: "bg-primary/20 text-primary border-primary/30",
  legendary: "bg-warning/20 text-warning border-warning/30",
};

export const AchievementBadge = ({
  name,
  description,
  earned,
  icon = "trophy",
  rarity = "common",
  className
}: AchievementBadgeProps) => {
  const IconComponent = iconMap[icon];
  
  return (
    <div className={cn(
      "flex items-center gap-3 p-3 rounded-lg border transition-all duration-300",
      earned 
        ? "bg-card border-border/50 hover:border-border" 
        : "bg-muted/50 border-muted opacity-60",
      className
    )}>
      <div className={cn(
        "p-2 rounded-full flex items-center justify-center",
        earned ? rarityColors[rarity] : "bg-muted text-muted-foreground"
      )}>
        {earned ? (
          <IconComponent className="h-4 w-4" />
        ) : (
          <Lock className="h-4 w-4" />
        )}
      </div>
      
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className={cn(
            "font-medium text-sm",
            earned ? "text-foreground" : "text-muted-foreground"
          )}>
            {name}
          </h4>
          {earned && (
            <Badge variant="outline" className="text-xs">
              {rarity}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {description}
        </p>
      </div>
      
      {earned && (
        <div className="celebrate-pulse">
          <div className="w-3 h-3 rounded-full bg-success animate-pulse" />
        </div>
      )}
    </div>
  );
};