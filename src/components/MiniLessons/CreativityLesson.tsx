import { useState, useEffect } from "react";
import { LessonLayout } from "./LessonLayout";
import { LessonReflection } from "./LessonReflection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, ExternalLink, Play, BookOpen, Lightbulb, Zap } from "lucide-react";
import { useLessonProgress } from "@/hooks/useLessonProgress";

const reflectionQuestions = [
  {
    id: "limitations-creativity",
    question: "When have limitations helped you come up with a creative idea?",
    placeholder: "Think of a specific time when constraints led to innovation...",
    minLength: 60
  },
  {
    id: "create-constraints",
    question: "Create constraints for a creative project of your choice.",
    placeholder: "Choose a project and define specific limitations that will force creative thinking...",
    minLength: 80
  }
];

export const CreativityLesson = () => {
  const [currentSection, setCurrentSection] = useState(1);
  const [completedSections, setCompletedSections] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { markLessonComplete, isLessonComplete } = useLessonProgress();

  const lessonId = 4;

  useEffect(() => {
    if (isLessonComplete(lessonId)) {
      setIsSubmitted(true);
      setCompletedSections([1, 2, 3, 4]);
    }
  }, [isLessonComplete, lessonId]);

  const totalSections = 4;
  const progress = (completedSections.length / totalSections) * 100;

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
      title: "The Power of Constraints to Unlock Creativity",
      url: "https://brevity.wordpress.com/2022/10/12/the-power-of-constraints-to-unlock-creativity/#:~:text=%E2%80%9CConstraints%20allow%20us%20to%20be,than%20we'd%20otherwise%20make.",
      description: "Learn how limitations actually enhance creative thinking and innovation."
    },
    {
      type: "watch",
      title: "The Power of Constraints",
      url: "https://www.youtube.com/watch?v=BgoAFS3xu74",
      description: "Visual exploration of how constraints drive breakthrough innovation."
    }
  ];

  const renderIntroduction = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-warning" />
          Limitations Spark Innovation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Here's a counterintuitive truth: unlimited resources often lead to mediocre solutions, 
          while smart constraints force breakthrough thinking. In this lesson, you'll discover 
          how the world's most innovative companies and creators use limitations as a creative catalyst.
        </p>
        
        <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
          <h4 className="font-semibold text-warning mb-2">What You'll Learn:</h4>
          <ul className="space-y-1 text-sm">
            <li>• Why constraints enhance rather than limit creativity</li>
            <li>• How to design effective creative constraints</li>
            <li>• Real examples of constraint-driven innovation</li>
            <li>• Practical frameworks for your own creative projects</li>
          </ul>
        </div>

        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <p className="text-sm">
            <strong>Creative Challenge:</strong> By the end of this lesson, you'll design your own 
            creative project with strategic constraints that will push your thinking in new directions.
          </p>
        </div>

        <Button 
          onClick={() => markSectionComplete(1)} 
          className="w-full"
          size="lg"
        >
          Unlock Creative Constraints
        </Button>
      </CardContent>
    </Card>
  );

  const renderResources = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-warning" />
            Learning Resources
          </CardTitle>
          <p className="text-muted-foreground">
            These resources will challenge your assumptions about creativity and show you how constraints become catalysts.
          </p>
        </CardHeader>
      </Card>

      {resources.map((resource, index) => (
        <Card key={index} className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-warning/10 shrink-0">
                {resource.type === "read" ? (
                  <BookOpen className="h-5 w-5 text-warning" />
                ) : (
                  <Play className="h-5 w-5 text-warning" />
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
                  className="hover:bg-warning/10"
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
          Key Takeaways & Constraint Design
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
            <h4 className="font-semibold text-warning mb-2">Paradox of Choice</h4>
            <p className="text-sm">Too many options paralyze decision-making. Constraints focus your thinking.</p>
          </div>
          
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <h4 className="font-semibold text-primary mb-2">Forced Innovation</h4>
            <p className="text-sm">When you can't use obvious solutions, you discover unexpected ones.</p>
          </div>
          
          <div className="bg-secondary/5 rounded-lg p-4 border border-secondary/20">
            <h4 className="font-semibold text-secondary mb-2">Resource Efficiency</h4>
            <p className="text-sm">Constraints force you to do more with less, often leading to elegance.</p>
          </div>
          
          <div className="bg-success/5 rounded-lg p-4 border border-success/20">
            <h4 className="font-semibold text-success mb-2">Creative Momentum</h4>
            <p className="text-sm">Starting with constraints prevents creative paralysis and gets you moving.</p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-4">
          <h4 className="font-semibold mb-3">Types of Creative Constraints:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <strong>Time:</strong> Deadlines and time limits
            </div>
            <div>
              <strong>Resources:</strong> Budget or material limits
            </div>
            <div>
              <strong>Format:</strong> Size, length, or structure rules
            </div>
            <div>
              <strong>Function:</strong> Specific requirements to meet
            </div>
            <div>
              <strong>Style:</strong> Aesthetic or genre limitations
            </div>
            <div>
              <strong>Process:</strong> Method or tool restrictions
            </div>
          </div>
        </div>

        <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-4 w-4 text-warning" />
            <h4 className="font-semibold text-warning">Examples in Action</h4>
          </div>
          <ul className="text-sm space-y-1">
            <li>• Twitter's 280-character limit sparked micro-storytelling</li>
            <li>• Instagram's square format changed photography composition</li>
            <li>• Haikus' 5-7-5 structure creates poetic intensity</li>
            <li>• Six-word memoirs force powerful emotional compression</li>
          </ul>
        </div>

        <Button 
          onClick={() => markSectionComplete(3)} 
          className="w-full"
          size="lg"
        >
          Ready to Design My Constraints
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
      title="Creativity & Problem-Solving"
      subtitle="Limitations Spark Innovation"
      duration="12 min"
      progress={progress}
      currentSection={currentSection}
      totalSections={totalSections}
      icon={Heart}
    >
      {renderCurrentSection()}
    </LessonLayout>
  );
};
