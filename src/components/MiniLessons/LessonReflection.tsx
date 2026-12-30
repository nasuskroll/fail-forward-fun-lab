
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Save, Send, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLessonProgress } from "@/hooks/useLessonProgress";
import { useStudentDemo } from "@/contexts/StudentDemoContext";

interface ReflectionQuestion {
  id: string;
  question: string;
  placeholder?: string;
  minLength?: number;
}

interface LessonReflectionProps {
  questions: ReflectionQuestion[];
  lessonId: number;
  onSubmit: (responses: Record<string, string>) => Promise<boolean>;
  isSubmitted?: boolean;
}

export const LessonReflection = ({
  questions,
  lessonId,
  onSubmit,
  isSubmitted = false
}: LessonReflectionProps) => {
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingReflections, setLoadingReflections] = useState(true);
  const { toast } = useToast();
  const { saveReflection, getReflections, isLessonComplete } = useLessonProgress();
  const isDemo = useStudentDemo();

  // Check if lesson is already complete
  const lessonAlreadyComplete = isLessonComplete(lessonId);
  const finalIsSubmitted = isSubmitted || lessonAlreadyComplete;

  useEffect(() => {
    loadSavedReflections();
  }, []);

  const loadSavedReflections = async () => {
    try {
      const savedResponses = await getReflections(lessonId);
      setResponses(savedResponses);
    } catch (error) {
      console.error('Error loading reflections:', error);
    } finally {
      setLoadingReflections(false);
    }
  };

  const handleResponseChange = (questionId: string, value: string) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSave = async () => {
    try {
      const savePromises = Object.entries(responses).map(([questionId, response]) => 
        saveReflection(lessonId, questionId, response)
      );
      
      const saved = await Promise.all(savePromises);
      if (saved.some(result => !result)) throw new Error('Reflection could not be saved');
      
      toast({
        title: "Progress Saved",
        description: "Your reflection has been saved as a draft.",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save your progress. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async () => {
    // Validate responses
    const incompleteQuestions = questions.filter(q => {
      const response = responses[q.id]?.trim() || "";
      return response.length < (q.minLength || 10);
    });

    if (incompleteQuestions.length > 0) {
      toast({
        title: "Incomplete Reflection",
        description: `Please provide thoughtful responses to all questions (minimum ${incompleteQuestions[0].minLength || 10} characters each).`,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Save all reflections to database
      const savePromises = Object.entries(responses).map(([questionId, response]) => 
        saveReflection(lessonId, questionId, response)
      );
      
      const saved = await Promise.all(savePromises);
      if (saved.some(result => !result)) throw new Error('Reflection could not be saved');
      
      const completed = await onSubmit(responses);
      if (!completed) throw new Error('Lesson completion was not verified');
      
      toast({
        title: "Reflection Submitted! 🎉",
        description: "Great work completing this lesson reflection!",
      });
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Failed to submit your reflection. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getResponseCount = (questionId: string) => {
    return responses[questionId]?.trim().length || 0;
  };

  const isComplete = questions.every(q => {
    const response = responses[q.id]?.trim() || "";
    return response.length >= (q.minLength || 10);
  });

  if (loadingReflections) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Loading your reflections...</p>
        </CardContent>
      </Card>
    );
  }

  if (isDemo) {
    return (
      <Card>
        <CardHeader><CardTitle>Sample Lesson Reflections</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <p className="text-muted-foreground">Fictional sample responses. This demo is read-only.</p>
          {questions.map(question => (
            <div key={question.id}>
              <h3 className="font-semibold mb-2">{question.question}</h3>
              <p className="text-muted-foreground">{responses[question.id] || "Not completed yet in this sample."}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (finalIsSubmitted) {
    return (
      <Card className="border-success/50 bg-success/5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-success" />
            <CardTitle className="text-success">Reflection Complete!</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            You've successfully submitted your reflection for this lesson. 
            Your thoughtful responses show great engagement with the material.
          </p>
          <Badge className="bg-success/20 text-success border-success/30">
            Lesson Complete ✓
          </Badge>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          Reflection Questions
        </CardTitle>
        <p className="text-muted-foreground">
          Take time to reflect on what you've learned. Thoughtful responses will help solidify your understanding.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {questions.map((question, index) => {
          const charCount = getResponseCount(question.id);
          const minLength = question.minLength || 10;
          const isValid = charCount >= minLength;

          return (
            <div key={question.id} className="space-y-3">
              <div className="flex items-start justify-between">
                <label className="text-sm font-medium leading-relaxed">
                  <span className="text-primary mr-2">{index + 1}.</span>
                  {question.question}
                </label>
                <Badge 
                  variant={isValid ? "default" : "outline"}
                  className={`text-xs ${isValid ? 'bg-success/20 text-success border-success/30' : ''}`}
                >
                  {charCount}/{minLength}+
                </Badge>
              </div>
              
              <Textarea
                placeholder={question.placeholder || "Share your thoughts..."}
                value={responses[question.id] || ""}
                onChange={(e) => handleResponseChange(question.id, e.target.value)}
                className="min-h-[120px] resize-none"
                disabled={finalIsSubmitted}
              />
              
              {charCount > 0 && charCount < minLength && (
                <p className="text-xs text-muted-foreground">
                  Please write at least {minLength - charCount} more characters for a complete response.
                </p>
              )}
            </div>
          );
        })}

        <div className="flex gap-3 pt-4 border-t border-border/50">
          <Button 
            variant="outline" 
            onClick={handleSave}
            disabled={Object.keys(responses).length === 0}
          >
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          
          <Button 
            onClick={handleSubmit} 
            disabled={!isComplete || isSubmitting}
            className="min-w-[140px]"
          >
            {isSubmitting ? (
              "Submitting..."
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Submit Reflection
              </>
            )}
          </Button>
        </div>

        {!isComplete && (
          <p className="text-xs text-muted-foreground">
            Complete all reflection questions to submit your lesson.
          </p>
        )}
      </CardContent>
    </Card>
  );
};
