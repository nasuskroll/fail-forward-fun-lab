import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Save, Send, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ReflectionQuestion {
  id: string;
  question: string;
  placeholder?: string;
  minLength?: number;
}

interface LessonReflectionProps {
  questions: ReflectionQuestion[];
  onSubmit: (responses: Record<string, string>) => void;
  onSave?: (responses: Record<string, string>) => void;
  savedResponses?: Record<string, string>;
  isSubmitted?: boolean;
}

export const LessonReflection = ({
  questions,
  onSubmit,
  onSave,
  savedResponses = {},
  isSubmitted = false
}: LessonReflectionProps) => {
  const [responses, setResponses] = useState<Record<string, string>>(savedResponses);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleResponseChange = (questionId: string, value: string) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSave = () => {
    onSave?.(responses);
    toast({
      title: "Progress Saved",
      description: "Your reflection has been saved as a draft.",
    });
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
    
    // Simulate submission delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    onSubmit(responses);
    setIsSubmitting(false);
    
    toast({
      title: "Reflection Submitted! 🎉",
      description: "Great work completing this lesson reflection!",
    });
  };

  const getResponseCount = (questionId: string) => {
    return responses[questionId]?.trim().length || 0;
  };

  const isComplete = questions.every(q => {
    const response = responses[q.id]?.trim() || "";
    return response.length >= (q.minLength || 10);
  });

  if (isSubmitted) {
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
                disabled={isSubmitted}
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
          {onSave && (
            <Button 
              variant="outline" 
              onClick={handleSave}
              disabled={Object.keys(responses).length === 0}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
          )}
          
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