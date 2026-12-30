
import { useState, useEffect } from "react";
import { LessonLayout } from "./LessonLayout";
import { LessonReflection } from "./LessonReflection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, ExternalLink, Play, BookOpen, Lightbulb } from "lucide-react";
import { useLessonProgress } from "@/hooks/useLessonProgress";

const reflectionQuestions = [
  {
    id: "surprise",
    question: "What surprised you about how sales and profits work?",
    placeholder: "Think about any assumptions that were challenged or new insights you gained...",
    minLength: 50
  },
  {
    id: "roi-learning",
    question: "What's something you learned about ROI and how you can use it?",
    placeholder: "Consider how ROI calculations could help you make better business decisions...",
    minLength: 50
  },
  {
    id: "selling-perspective",
    question: "How did the videos and readings change your perspective on what it means to 'sell'?",
    placeholder: "Reflect on how your understanding of selling has evolved...",
    minLength: 50
  },
  {
    id: "cuban-advice",
    question: "What pieces of selling advice from Mark Cuban did you find most helpful?",
    placeholder: "Share specific advice and explain why it resonated with you...",
    minLength: 50
  }
];

export const SalesROILesson = () => {
  const [currentSection, setCurrentSection] = useState(1);
  const [completedSections, setCompletedSections] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { markLessonComplete, isLessonComplete } = useLessonProgress();

  const lessonId = 1;
  const totalSections = 4;
  const progress = (completedSections.length / totalSections) * 100;

  useEffect(() => {
    const checkLessonComplete = async () => {
      if (isLessonComplete(lessonId)) {
        setIsSubmitted(true);
        setCompletedSections([1, 2, 3, 4]);
      }
    };
    checkLessonComplete();
  }, [lessonId]);

  const markSectionComplete = (section: number) => {
    if (!completedSections.includes(section)) {
      setCompletedSections(prev => [...prev, section]);
    }
    if (section < totalSections) {
      setCurrentSection(section + 1);
    }
  };

  const handleReflectionSubmit = async (responses: Record<string, string>) => {
    const completed = await markLessonComplete(lessonId);
    if (!completed) return false;
    setIsSubmitted(true);
    markSectionComplete(4);
    return true;
  };

  const resources = [
    {
      type: "read",
      title: "What is Return on Investment (ROI) and How to Calculate it",
      url: "https://www.investopedia.com/terms/r/returnoninvestment.asp",
      description: "Learn the fundamentals of ROI calculation and why it matters for business decisions."
    },
    {
      type: "watch",
      title: "The Return On Investment (ROI) in One Minute",
      url: "https://www.youtube.com/watch?v=O-wq-C-52NY",
      description: "Quick explanation of ROI with examples and formula."
    },
    {
      type: "read",
      title: "How a 4-Year-Old Turned a Lemonade Stand Into a Million-Dollar Brand",
      url: "https://www.bebusinesssmart.com/mikaila-ulmer-how-a-4-year-old-turned-a-lemonade-stand-into-a-million-dollar-brand/",
      description: "Inspiring story of young entrepreneurship and smart business thinking."
    },
    {
      type: "watch",
      title: "Mark Cuban: How to Sell Anything",
      url: "https://www.youtube.com/watch?v=xu21KLDwIsk",
      description: "Sales wisdom from billionaire entrepreneur Mark Cuban."
    },
    {
      type: "read",
      title: "How to sell from Mark Cuban",
      url: "https://www.scienceofpeople.com/how-to-sell-mark-cuban-sales-pitch/",
      description: "Breakdown of Mark Cuban's sales techniques and strategies."
    }
  ];

  const renderIntroduction = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          The Power of Small Profits & Fast Thinking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Welcome to your first mini-lesson! In this lesson, you'll discover how successful entrepreneurs 
          think about sales and return on investment (ROI). You'll learn that massive success often starts 
          with understanding small profits and making quick, informed decisions.
        </p>
        
        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <h4 className="font-semibold text-primary mb-2">What You'll Learn:</h4>
          <ul className="space-y-1 text-sm">
            <li>• How to calculate and understand ROI</li>
            <li>• Why small profits matter more than you think</li>
            <li>• Real-world sales strategies from successful entrepreneurs</li>
            <li>• How to change your mindset about selling</li>
          </ul>
        </div>

        <Button 
          onClick={() => markSectionComplete(1)} 
          className="w-full"
          size="lg"
        >
          Let's Start Learning!
        </Button>
      </CardContent>
    </Card>
  );

  const renderResources = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Learning Resources
          </CardTitle>
          <p className="text-muted-foreground">
            Work through these resources in order. Take notes and think about how each piece connects to your own entrepreneurial goals.
          </p>
        </CardHeader>
      </Card>

      {resources.map((resource, index) => (
        <Card key={index} className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-secondary/10 shrink-0">
                {resource.type === "read" ? (
                  <BookOpen className="h-5 w-5 text-secondary" />
                ) : (
                  <Play className="h-5 w-5 text-secondary" />
                )}
              </div>
              
              <div className="flex-1 space-y-3">
                <div>
                  <Badge variant="outline" className="mb-2">
                    {resource.type === "read" ? "READ" : "WATCH"}
                  </Badge>
                  <h4 className="font-semibold">{resource.title}</h4>
                  <p className="text-sm text-muted-foreground">{resource.description}</p>
                </div>
                
                <Button 
                  variant="outline" 
                  size="sm"
                  className="hover:bg-secondary/10"
                  onClick={async () => {
                    try {
                      // Try to open in new tab first
                      const newWindow = window.open(resource.url, '_blank', 'noopener,noreferrer');
                      if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
                        throw new Error('Popup blocked');
                      }
                    } catch (e) {
                      // Fallback: copy to clipboard
                      try {
                        await navigator.clipboard.writeText(resource.url);
                        alert(`Link copied to clipboard: ${resource.url}\nPlease paste it in your browser to view the ${resource.type === "read" ? "article" : "video"}.`);
                      } catch (clipboardError) {
                        // Final fallback: show URL
                        prompt('Copy this URL to view the content:', resource.url);
                      }
                    }
                  }}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {resource.type === "read" ? "Read Article" : "Watch Video"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="text-center pt-4">
        <Button 
          onClick={() => markSectionComplete(2)} 
          size="lg"
          className="min-w-[200px]"
        >
          I've Completed the Resources
        </Button>
      </div>
    </div>
  );

  const renderKeyTakeaways = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-warning" />
          Key Takeaways
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <h4 className="font-semibold text-primary mb-2">ROI Thinking</h4>
            <p className="text-sm">Every decision is an investment. Calculate the return before you commit resources.</p>
          </div>
          
          <div className="bg-secondary/5 rounded-lg p-4 border border-secondary/20">
            <h4 className="font-semibold text-secondary mb-2">Small Profits Add Up</h4>
            <p className="text-sm">Don't dismiss small opportunities. They compound and teach valuable lessons.</p>
          </div>
          
          <div className="bg-success/5 rounded-lg p-4 border border-success/20">
            <h4 className="font-semibold text-success mb-2">Selling is Helping</h4>
            <p className="text-sm">The best sales come from genuinely solving problems for people.</p>
          </div>
          
          <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
            <h4 className="font-semibold text-warning mb-2">Speed Matters</h4>
            <p className="text-sm">Quick decision-making gives you more opportunities to learn and iterate.</p>
          </div>
        </div>

        <Button 
          onClick={() => markSectionComplete(3)} 
          className="w-full"
          size="lg"
        >
          Ready to Reflect
        </Button>
      </CardContent>
    </Card>
  );

  const renderCurrentSection = () => {
    switch (currentSection) {
      case 1:
        return renderIntroduction();
      case 2:
        return renderResources();
      case 3:
        return renderKeyTakeaways();
      case 4:
        return (
          <LessonReflection
            questions={reflectionQuestions}
            lessonId={lessonId}
            onSubmit={handleReflectionSubmit}
            isSubmitted={isSubmitted}
          />
        );
      default:
        return renderIntroduction();
    }
  };

  return (
    <LessonLayout
      title="Sales & ROI Fundamentals"
      subtitle="The Power of Small Profits & Fast Thinking"
      duration="15 min"
      progress={progress}
      currentSection={currentSection}
      totalSections={totalSections}
      icon={Target}
    >
      {renderCurrentSection()}
    </LessonLayout>
  );
};
