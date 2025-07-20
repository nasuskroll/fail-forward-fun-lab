import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface InteractiveBadgeProps {
  topic: string;
  lessonId: number;
  completed: boolean;
  isLocked: boolean;
  onClick?: (e?: any) => void;
}

const topicDefinitions: Record<number, Record<string, string>> = {
  1: {
    "ROI Thinking": "Every decision is an investment. Calculate the return before you commit resources.",
    "Small Profits Add Up": "Many small wins compound into significant success over time.",
    "Selling is Helping": "Great selling focuses on solving problems, not pushing products.",
    "Speed Matters": "Quick action and iteration beats perfect planning every time."
  },
  2: {
    "Emotional Triggers": "Content that evokes strong emotions (awe, anger, joy) gets shared more.",
    "Social Currency": "People share content that makes them look good or helps them connect with others.",
    "Practical Value": "Useful, actionable content gets shared because it helps others.",
    "Timing & Context": "When and where you share matters as much as what you share."
  },
  3: {
    "People Want to Help": "Research shows we underestimate others' willingness to help by 50%.",
    "Fear is Normal": "Everyone feels nervous about asking. Acknowledge it and ask anyway.",
    "Specific Requests Work": "Vague asks get vague responses. Be clear about what you need.",
    "No Means Not Now": "Rejection isn't personal. It's often about timing or circumstances."
  },
  4: {
    "Paradox of Choice": "Too many options paralyze decision-making. Constraints focus your thinking.",
    "Forced Innovation": "When you can't use obvious solutions, you discover unexpected ones.",
    "Resource Efficiency": "Constraints force you to do more with less, often leading to elegance.",
    "Creative Momentum": "Starting with constraints prevents creative paralysis and gets you moving."
  }
};

export const InteractiveBadge = ({ topic, lessonId, completed, isLocked, onClick }: InteractiveBadgeProps) => {
  const definition = topicDefinitions[lessonId]?.[topic] || "Key concept from this lesson";
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div>
            <Badge 
              variant={completed ? "default" : "outline"}
              className={`text-xs cursor-help transition-all hover:scale-105 ${isLocked ? 'opacity-50' : ''}`}
            >
              {topic}
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <p className="text-sm">{definition}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};