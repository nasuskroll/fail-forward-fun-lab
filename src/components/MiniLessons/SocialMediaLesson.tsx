
import { useState, useEffect } from "react";
import { LessonLayout } from "./LessonLayout";
import { LessonReflection } from "./LessonReflection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, ExternalLink, Play, BookOpen, Lightbulb } from "lucide-react";
import { useLessonProgress } from "@/hooks/useLessonProgress";

const reflectionQuestions = [
  {
    id: "recent-posts",
    question: "What are two posts you shared recently?",
    placeholder: "Describe the posts you shared and what motivated you to share them...",
    minLength: 50
  },
  {
    id: "shareability-factors",
    question: "What made them memorable, clever, emotional and ultimately shareable?",
    placeholder: "Analyze the specific elements that made these posts compelling to share...",
    minLength: 75
  }
];

export const SocialMediaLesson = () => {
  const [currentSection, setCurrentSection] = useState(1);
  const [completedSections, setCompletedSections] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { markLessonComplete, isLessonComplete } = useLessonProgress();

  const lessonId = 2;
  const totalSections = 4;
  const progress = (completedSections.length / totalSections) * 100;

  useEffect(() => {
    if (isLessonComplete(lessonId)) {
      setIsSubmitted(true);
      setCompletedSections([1, 2, 3, 4]);
    }
  }, [isLessonComplete, lessonId]);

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
      title: "The Psychology of Why We Share",
      url: "https://everyonesocial.com/blog/the-psychology-of-how-and-why-we-share/#:~:text=At%20the%20end%20of%20the,motivated%20by%20these%20two%20factors",
      description: "Understand the psychological triggers that make content shareable."
    },
    {
      type: "watch",
      title: "Contagious: Why do Things Go Viral",
      url: "https://www.youtube.com/watch?v=iRMdvhBiOQU",
      description: "Learn the science behind viral content and what makes things spread."
    }
  ];

  const renderIntroduction = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-secondary" />
          Virality Isn't Luck—It's Strategy
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Think viral content just happens by accident? Think again! In this lesson, you'll discover 
          the psychological principles that drive people to share content and how successful marketers 
          use these insights to create strategic viral campaigns.
        </p>
        
        <div className="bg-secondary/5 rounded-lg p-4 border border-secondary/20">
          <h4 className="font-semibold text-secondary mb-2">What You'll Learn:</h4>
          <ul className="space-y-1 text-sm">
            <li>• The psychology behind why people share content</li>
            <li>• Key elements that make content go viral</li>
            <li>• How to analyze your own sharing behavior</li>
            <li>• Strategic approaches to creating shareable content</li>
          </ul>
        </div>

        <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
          <p className="text-sm">
            <strong>Pro Tip:</strong> As you go through this lesson, pay attention to what makes 
            YOU want to share something. You're the best test case for understanding viral psychology!
          </p>
        </div>

        <Button 
          onClick={() => markSectionComplete(1)} 
          className="w-full"
          size="lg"
        >
          Unlock the Secrets of Virality
        </Button>
      </CardContent>
    </Card>
  );

  const renderResources = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-secondary" />
            Learning Resources
          </CardTitle>
          <p className="text-muted-foreground">
            These resources will reveal the science behind viral content. Pay attention to the psychological triggers they discuss.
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
          <div className="bg-secondary/5 rounded-lg p-4 border border-secondary/20">
            <h4 className="font-semibold text-secondary mb-2">Emotional Triggers</h4>
            <p className="text-sm">Content that evokes strong emotions (awe, anger, joy) gets shared more.</p>
          </div>
          
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <h4 className="font-semibold text-primary mb-2">Social Currency</h4>
            <p className="text-sm">People share content that makes them look good or helps them connect with others.</p>
          </div>
          
          <div className="bg-success/5 rounded-lg p-4 border border-success/20">
            <h4 className="font-semibold text-success mb-2">Practical Value</h4>
            <p className="text-sm">Useful, actionable content gets shared because it helps others.</p>
          </div>
          
          <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
            <h4 className="font-semibold text-warning mb-2">Timing & Context</h4>
            <p className="text-sm">When and where you share matters as much as what you share.</p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-4">
          <h4 className="font-semibold mb-2">The STEPPS Framework:</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
            <div><strong>S</strong>ocial Currency</div>
            <div><strong>T</strong>riggers</div>
            <div><strong>E</strong>motion</div>
            <div><strong>P</strong>ublic</div>
            <div><strong>P</strong>ractical Value</div>
            <div><strong>S</strong>tories</div>
          </div>
        </div>

        <Button 
          onClick={() => markSectionComplete(3)} 
          className="w-full"
          size="lg"
        >
          Ready to Analyze My Sharing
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
      title="Social Media Marketing"
      subtitle="Virality Isn't Luck—It's Strategy"
      duration="20 min"
      progress={progress}
      currentSection={currentSection}
      totalSections={totalSections}
      icon={Zap}
    >
      {renderCurrentSection()}
    </LessonLayout>
  );
};
