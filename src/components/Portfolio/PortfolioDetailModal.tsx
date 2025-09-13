import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { getLessonReflectionQuestions } from "@/hooks/useLessonReflectionQuestions";

interface PortfolioDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  portfolio: {
    id: string;
    title: string;
    description?: string;
    category: string;
    evidence_type: string;
    submission_images?: string[];
    submission_files?: string[];
    submission_text?: string;
    reflection?: string;
    reflection_questions?: Record<string, string>;
    created_at: string;
    user_name?: string;
    user_avatar?: string;
    lesson_id?: number;
    challenge_id?: number;
    user_id?: string;
  };
  showEvidenceByDefault?: boolean;
}

const categoryColors = {
  "Sales & ROI": "bg-success/20 text-success border-success/30",
  "Social Media": "bg-primary/20 text-primary border-primary/30", 
  "Networking": "bg-secondary/20 text-secondary border-secondary/30",
  "Creativity": "bg-warning/20 text-warning border-warning/30",
};

const evidenceIcons = {
  video: "🎥",
  photo: "📸", 
  social: "📱",
  written: "✍️",
};

const evidenceTypeLabels = {
  video: "Video Documentation",
  photo: "Photo Journal",
  social: "Social Media Post", 
  written: "Written Journal",
};

export const PortfolioDetailModal = ({ isOpen, onClose, portfolio, showEvidenceByDefault = false }: PortfolioDetailModalProps) => {
  const [showEvidence, setShowEvidence] = useState(showEvidenceByDefault);
  
  useEffect(() => {
    setShowEvidence(showEvidenceByDefault);
  }, [showEvidenceByDefault]);
  
  const evidenceFiles = portfolio.submission_images || portfolio.submission_files || [];
  const hasEvidence = (evidenceFiles && evidenceFiles.length > 0) || 
                     portfolio.submission_text || 
                     portfolio.evidence_type === 'video' || 
                     portfolio.evidence_type === 'social' ||
                     portfolio.evidence_type === 'photo' ||
                     portfolio.evidence_type === 'written';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{evidenceIcons[portfolio.evidence_type as keyof typeof evidenceIcons] || "📝"}</span>
              <div>
                <h2 className="text-xl font-semibold">{portfolio.title}</h2>
                <Badge variant="outline" className={cn("text-xs mt-1", categoryColors[portfolio.category as keyof typeof categoryColors])}>
                  {portfolio.category}
                </Badge>
              </div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* User Info */}
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={portfolio.user_avatar} />
              <AvatarFallback>{portfolio.user_name?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{portfolio.user_name || "Unknown User"}</div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {new Date(portfolio.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Description */}
          {portfolio.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-sm leading-relaxed bg-muted/50 p-4 rounded-lg">{portfolio.description}</p>
            </div>
          )}

          {/* Reflection Questions & Answers */}
          {portfolio.reflection_questions && Object.keys(portfolio.reflection_questions).length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Reflection Questions & Answers</h3>
              <div className="space-y-4">
                {Object.entries(portfolio.reflection_questions).map(([questionId, answer], index) => {
                  // Global question registry for all lessons
                  const globalQuestions: Record<string, string> = {
                    // Lesson 1 (Sales & ROI)
                    "roi-calculation": "Can you walk me through how you calculated the ROI for this campaign?",
                    "key-metrics": "What were the key metrics you tracked to measure success?",
                    "improvement-strategies": "What strategies would you implement to improve the ROI next time?",
                    
                    // Lesson 2 (Social Media)  
                    "recent-posts": "Which of your recent posts performed best and why do you think that was?",
                    "shareability-factors": "What factors make content more shareable on social media?",
                    "limitations-creativity": "How do platform limitations affect your creativity?",
                    "create-constraints": "How can you create within constraints while maintaining your unique voice?",
                    
                    // Lesson 3 (Networking)
                    "networking-approach": "How do you typically approach networking in professional settings?",
                    "valuable-connections": "What makes a professional connection valuable to you?",
                    "maintain-relationships": "How do you maintain and nurture your professional relationships?",
                    
                    // Lesson 4 (Creativity)
                    "creative-process": "Walk me through your creative process for this project.",
                    "inspiration-sources": "What were your main sources of inspiration?"
                  };
                  
                  // Normalize function
                  const normalize = (text: string): string => {
                    if (!text) return '';
                    return text.toLowerCase()
                      .trim()
                      .replace(/^question:\s*/i, '')
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-+|-+$/g, '');
                  };
                  
                  // Get lesson ID 
                  let lessonId = portfolio.lesson_id;
                  if (!lessonId) {
                    const categoryMap: Record<string, number> = {
                      "Sales & ROI": 1, "Sales & ROI Fundamentals": 1, "sales-roi": 1, "sales-roi-fundamentals": 1,
                      "Social Media": 2, "Social Media Marketing": 2, "social-media": 2, "social-media-marketing": 2,
                      "Networking": 3, "Networking & Negotiation": 3, "networking": 3, "networking-negotiation": 3,
                      "Creativity": 4, "Creativity & Problem-Solving": 4, "creativity": 4, "creativity-problem-solving": 4, "creativity-and-problem-solving": 4
                    };
                    lessonId = categoryMap[portfolio.category] || categoryMap[normalize(portfolio.category)] || null;
                  }
                  
                  // Build extended map
                  const lessonQuestions = lessonId ? getLessonReflectionQuestions(lessonId) : {};
                  const extendedMap: Record<string, string> = { ...globalQuestions, ...lessonQuestions };
                  
                  // Add normalized keys for lesson questions
                  Object.entries(lessonQuestions).forEach(([key, text]) => {
                    const normalizedKey = normalize(text);
                    if (normalizedKey && !extendedMap[normalizedKey]) {
                      extendedMap[normalizedKey] = text;
                    }
                  });
                  
                  // Resolve question text
                  const normalizedQuestionId = normalize(questionId);
                  let questionText = extendedMap[normalizedQuestionId] || 
                                    extendedMap[questionId] || 
                                    lessonQuestions[questionId] ||
                                    questionId.charAt(0).toUpperCase() + questionId.slice(1).replace(/-/g, ' ');
                  
                  // Clean up text
                  questionText = questionText.replace(/^Question:\s*/i, '').trim();
                  
                  return (
                    <div key={index} className="bg-muted/50 p-4 rounded-lg">
                      <div className="font-medium text-sm mb-2 text-primary">Question: {questionText}</div>
                      <div className="text-sm leading-relaxed text-muted-foreground mb-1">{answer.length} characters</div>
                      <div className="font-medium text-sm mb-1">Your Response:</div>
                      <div className="text-sm leading-relaxed">{answer}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* General Reflection or Submission Text */}
          {(portfolio.reflection || portfolio.submission_text) && (
            <div>
              <h3 className="font-semibold mb-2">Reflection</h3>
              <p className="text-sm leading-relaxed bg-muted/50 p-4 rounded-lg">
                {portfolio.reflection || portfolio.submission_text}
              </p>
            </div>
          )}

          {/* Evidence Section */}
          {hasEvidence && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Evidence Submission</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowEvidence(!showEvidence)}
                  className="flex items-center gap-2"
                >
                  <span className="text-lg">{evidenceIcons[portfolio.evidence_type as keyof typeof evidenceIcons] || "📝"}</span>
                  {evidenceTypeLabels[portfolio.evidence_type as keyof typeof evidenceTypeLabels] || "Evidence"}
                  {showEvidence ? " (Hide)" : " (Show)"}
                </Button>
              </div>
              
              {showEvidence && (
                <div className="bg-muted/50 p-4 rounded-lg border">
                  {/* Text Submission */}
                  {portfolio.submission_text && (
                    <div className="mb-4">
                      <div className="text-sm font-medium mb-2">Written Submission:</div>
                      <div className="text-sm leading-relaxed whitespace-pre-wrap bg-background p-3 rounded border">
                        {portfolio.submission_text}
                      </div>
                    </div>
                  )}
                  
                  {/* File Submissions */}
                  {evidenceFiles && evidenceFiles.length > 0 && (
                    <div>
                      <div className="text-sm font-medium mb-3">Files ({evidenceFiles.length}):</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {evidenceFiles.map((fileUrl, index) => {
                          const isVideo = portfolio.evidence_type === 'video' || 
                                         fileUrl.includes('.mp4') || 
                                         fileUrl.includes('.mov') || 
                                         fileUrl.includes('.avi') || 
                                         fileUrl.includes('.webm') ||
                                         fileUrl.startsWith('data:video/');
                                         
                          const isDocument = fileUrl.includes('.pdf') || 
                                            fileUrl.includes('.doc') || 
                                            fileUrl.includes('.docx') ||
                                            fileUrl.startsWith('data:application/');
                          
                          if (isVideo) {
                            return (
                              <video 
                                key={index}
                                src={fileUrl}
                                className="w-full h-48 object-cover rounded border"
                                controls
                                preload="metadata"
                              />
                            );
                          } else if (isDocument) {
                            return (
                              <div 
                                key={index}
                                className="w-full h-32 rounded border bg-blue-50 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors"
                                onClick={() => {
                                  const link = document.createElement('a');
                                  link.href = fileUrl;
                                  link.download = `document-${index + 1}`;
                                  link.click();
                                }}
                              >
                                <span className="text-2xl mb-1">📄</span>
                                <span className="text-sm font-medium">Document {index + 1}</span>
                                <span className="text-xs text-muted-foreground">Click to download</span>
                              </div>
                            );
                          }
                          return (
                            <img 
                              key={index}
                              src={fileUrl} 
                              alt={`Evidence ${index + 1}`}
                              className="w-full h-48 object-cover rounded border cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => window.open(fileUrl, '_blank')}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};