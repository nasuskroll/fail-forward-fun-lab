import { useState, useEffect } from "react";
import { LessonLayout } from "./LessonLayout";
import { LessonReflection } from "./LessonReflection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, ExternalLink, Play, BookOpen, Lightbulb, Target } from "lucide-react";
import { useLessonProgress } from "@/hooks/useLessonProgress";

const reflectionQuestions = [
  {
    id: "afraid-to-ask",
    question: "What's something you've wanted to ask for but were afraid to?",
    placeholder: "Be honest about something you've hesitated to request...",
    minLength: 40
  },
  {
    id: "what-if-asked",
    question: "What would happen if you asked?",
    placeholder: "Think through the realistic best and worst case scenarios...",
    minLength: 50
  },
  {
    id: "ask-result",
    question: "Ask for it. What was the result?",
    placeholder: "Actually ask for what you identified above, then share what happened...",
    minLength: 75
  }
];

export const NetworkingLesson = () => {
  const [currentSection, setCurrentSection] = useState(1);
  const [completedSections, setCompletedSections] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { markLessonComplete, isLessonComplete } = useLessonProgress();

  const lessonId = 3;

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
      title: "If you Want Something, Ask for it",
      url: "https://www.gsb.stanford.edu/insights/francis-flynn-if-you-want-something-ask-it",
      description: "Stanford research on the psychology of asking and why we underestimate people's willingness to help."
    },
    {
      type: "watch",
      title: "Ask for 10% Off - The Coffee Challenge from Noah Kagan",
      url: "https://www.youtube.com/watch?v=09_qsDjOpsg",
      description: "Real-world exercise in overcoming fear of rejection and learning to ask."
    }
  ];

  const renderIntroduction = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-success" />
          The Power of Asking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Most people are afraid to ask for what they want. But here's the secret: the worst someone 
          can say is "no," and you're often surprised by how willing people are to help. This lesson 
          will change how you approach networking, negotiation, and getting what you need.
        </p>
        
        <div className="bg-success/5 rounded-lg p-4 border border-success/20">
          <h4 className="font-semibold text-success mb-2">What You'll Learn:</h4>
          <ul className="space-y-1 text-sm">
            <li>• Why we underestimate people's willingness to help</li>
            <li>• The psychology behind fear of asking</li>
            <li>• Practical techniques for making requests</li>
            <li>• How to handle rejection constructively</li>
          </ul>
        </div>

        <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
          <p className="text-sm">
            <strong>Challenge Alert:</strong> This lesson includes a real-world exercise where you'll 
            actually have to ask for something. Get ready to step out of your comfort zone!
          </p>
        </div>

        <Button 
          onClick={() => markSectionComplete(1)} 
          className="w-full"
          size="lg"
        >
          Learn the Art of Asking
        </Button>
      </CardContent>
    </Card>
  );

  const renderResources = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-success" />
            Learning Resources
          </CardTitle>
          <p className="text-muted-foreground">
            These resources will show you the science and art of asking. Pay attention to the practical techniques you can use.
          </p>
        </CardHeader>
      </Card>

      {resources.map((resource, index) => (
        <Card key={index} className="hover:shadow-md transition-all duration-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-success/10 shrink-0">
                {resource.type === "read" ? (
                  <BookOpen className="h-5 w-5 text-success" />
                ) : (
                  <Play className="h-5 w-5 text-success" />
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
                  className="hover:bg-success/10"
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
          Key Takeaways & Action Framework
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-success/5 rounded-lg p-4 border border-success/20">
            <h4 className="font-semibold text-success mb-2">People Want to Help</h4>
            <p className="text-sm">Research shows we underestimate others' willingness to help by 50%.</p>
          </div>
          
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <h4 className="font-semibold text-primary mb-2">Fear is Normal</h4>
            <p className="text-sm">Everyone feels nervous about asking. Acknowledge it and ask anyway.</p>
          </div>
          
          <div className="bg-secondary/5 rounded-lg p-4 border border-secondary/20">
            <h4 className="font-semibold text-secondary mb-2">Specific Requests Work</h4>
            <p className="text-sm">Vague asks get vague responses. Be clear about what you need.</p>
          </div>
          
          <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
            <h4 className="font-semibold text-warning mb-2">No Means Not Now</h4>
            <p className="text-sm">Rejection isn't personal. It's often about timing or circumstances.</p>
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-4">
          <h4 className="font-semibold mb-3">The CLEAR Ask Framework:</h4>
          <div className="space-y-2 text-sm">
            <div><strong>C</strong>ontext: Explain why you're asking</div>
            <div><strong>L</strong>ength: Keep it brief and focused</div>
            <div><strong>E</strong>xplicit: Be specific about what you want</div>
            <div><strong>A</strong>ltermatives: Offer options when possible</div>
            <div><strong>R</strong>espect: Accept their response gracefully</div>
          </div>
        </div>

        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-primary" />
            <h4 className="font-semibold text-primary">Your Challenge</h4>
          </div>
          <p className="text-sm">
            In the reflection section, you'll identify something you want to ask for, 
            plan your approach, and then actually do it. This is where theory becomes practice!
          </p>
        </div>

        <Button 
          onClick={() => markSectionComplete(3)} 
          className="w-full"
          size="lg"
        >
          Ready for the Challenge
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
      title="Networking & Negotiation"
      subtitle="The Power of Asking"
      duration="18 min"
      progress={progress}
      currentSection={currentSection}
      totalSections={totalSections}
      icon={Users}
    >
      {renderCurrentSection()}
    </LessonLayout>
  );
};
