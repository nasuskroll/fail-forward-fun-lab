import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePortfolio } from "@/hooks/usePortfolio";
import { useLessonReflections } from "@/hooks/useLessonReflections";
import { ChallengePeerGallery } from "@/components/Challenges/ChallengePeerGallery";
import { PortfolioDetailModal } from "./PortfolioDetailModal";
import { PortfolioShareModal } from "./PortfolioShareModal";
import { supabase } from "@/integrations/supabase/client";
import { usePortfolioSharing } from "@/hooks/usePortfolioSharing";
import { Folder, Star, Calendar, Trophy, BookOpen, Target, Users, Share, Link, Download, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

// Lesson data for getting lesson titles and questions
const miniLessons = [
  {
    id: 1,
    title: "Sales & ROI Fundamentals",
    questions: {
      "surprise": "What surprised you about how sales and profits work?",
      "roi-learning": "What's something you learned about ROI and how you can use it?",
      "selling-perspective": "How did the videos and readings change your perspective on what it means to 'sell'?",
      "cuban-advice": "What pieces of selling advice from Mark Cuban did you find most helpful?"
    }
  },
  {
    id: 2,
    title: "Social Media Marketing",
    questions: {
      "emotional_triggers": "What emotional triggers do you see in successful social media posts?",
      "social_currency": "How can you make your content shareable and give people 'social currency'?",
      "practical_value": "What practical value can you offer your audience through social media?",
      "timing_context": "How important is timing and context when posting on social media?"
    }
  },
  {
    id: 3,
    title: "Networking & Negotiation",
    questions: {
      "people_help": "How does believing 'people want to help' change your approach to networking?",
      "fear_normal": "What fears do you have about networking, and how can you overcome them?",
      "specific_requests": "Why are specific requests more effective than vague asks?",
      "not_now": "How can you view 'no' as 'not now' instead of rejection?"
    }
  },
  {
    id: 4,
    title: "Creativity & Problem Solving",
    questions: {
      "creative_confidence": "What gives you confidence in your creative abilities?",
      "problem_solving": "How do you approach complex problems step by step?",
      "innovation_mindset": "What does innovation mean to you personally?",
      "creative_process": "What's your personal creative process for generating ideas?"
    }
  }
];

const getLessonTitle = (lessonId: number): string => {
  const lesson = miniLessons.find(l => l.id === lessonId);
  return lesson ? lesson.title : `Lesson ${lessonId}`;
};

const getLessonQuestion = (lessonId: number, questionId: string): string => {
  const lesson = miniLessons.find(l => l.id === lessonId);
  return lesson?.questions[questionId as keyof typeof lesson.questions] || `Question: ${questionId}`;
};

interface StudentPortfolioProps {
  sharedUserId?: string;
  sharedPortfolioToken?: string;
  isPublicView?: boolean;
  publicPortfolioItems?: any[];
  publicLoading?: boolean;
}

export const StudentPortfolio = ({ sharedUserId, sharedPortfolioToken, isPublicView = false, publicPortfolioItems, publicLoading = false }: StudentPortfolioProps) => {
  const { portfolioItems: fetchedItems, loading: portfolioLoading, toggleFeatured, syncPortfolioFromChallenges } = usePortfolio(sharedUserId, sharedPortfolioToken);
  const { getGroupedReflections, loading: reflectionsLoading } = useLessonReflections();
  
  // Use publicPortfolioItems if provided (for public pages), otherwise use fetched items
  const portfolioItems = isPublicView ? (publicPortfolioItems ?? fetchedItems) : fetchedItems;
  const loading = isPublicView ? publicLoading : portfolioLoading;
  
  const { createPortfolioShare } = usePortfolioSharing();
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [peerGalleryOpen, setPeerGalleryOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);
  const [showEvidenceByDefault, setShowEvidenceByDefault] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const isSharedView = !!sharedUserId || !!sharedPortfolioToken || isPublicView;
  const isPortfolioComplete = portfolioItems.length >= 20;

  // Extract reflections from public portfolio data when in public view
  const getPublicReflections = () => {
    if (!isPublicView || !publicPortfolioItems) return {};
    
    const grouped: Record<number, Record<string, string>> = {};
    
    publicPortfolioItems.forEach(item => {
      if (item.lesson_id && item.reflections) {
        grouped[item.lesson_id] = item.reflections;
      }
    });
    
    return grouped;
  };

  // Use public reflections when in public view, otherwise use fetched reflections
  const reflections = isPublicView ? getPublicReflections() : getGroupedReflections();

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'challenge':
      case 'Sales & Revenue':
      case 'Social Media Marketing':
      case 'Networking & Negotiation':
      case 'Creativity & Problem-Solving':
        return Target;
      case 'lesson':
      case 'Sales & ROI':
      case 'Social Media':
      case 'Networking':
      case 'Creativity':
        return BookOpen;
      default:
        return Trophy;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'challenge':
      case 'Sales & Revenue':
        return 'success';
      case 'Social Media Marketing':
      case 'Social Media':
        return 'primary';
      case 'Networking & Negotiation':
      case 'Networking':
        return 'secondary';
      case 'Creativity & Problem-Solving':
      case 'Creativity':
        return 'warning';
      case 'lesson':
      case 'Sales & ROI':
        return 'primary';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p>Loading your portfolio...</p>
      </div>
    );
  }

  if (portfolioItems.length === 0) {
    return (
      <div className="text-center p-8">
        <Folder className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold mb-2">Your Portfolio is Empty</h3>
        <p className="text-muted-foreground mb-4">
          Complete challenges and lessons to start building your portfolio!
        </p>
        <Button 
          variant="outline" 
          onClick={syncPortfolioFromChallenges}
          className="mt-2"
        >
          <Folder className="h-4 w-4 mr-2" />
          Sync Your Completed Work
        </Button>
      </div>
    );
  }

  return (
    <>
      <Tabs defaultValue="my-portfolio" className="w-full">
        <TabsList className={`grid w-full ${isPublicView ? 'grid-cols-2' : 'grid-cols-3'} max-w-lg mx-auto mb-8`}>
          <TabsTrigger value="my-portfolio" className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            Portfolio
          </TabsTrigger>
          <TabsTrigger value="reflections" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Reflections
          </TabsTrigger>
          {!isPublicView && (
            <TabsTrigger value="peer-gallery" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Peer Gallery
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="my-portfolio">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold">
                {isSharedView ? `Portfolio (${portfolioItems.length} items)` : `Your Portfolio (${portfolioItems.length} items)`}
              </h3>
              <p className="text-sm text-muted-foreground">
                {isSharedView ? "Completed challenges and lessons" : "Your completed challenges and lessons"}
              </p>
            </div>
            {!isSharedView && (
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShareModalOpen(true)}
                  className="text-sm"
                >
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button 
                  variant="outline" 
                  onClick={syncPortfolioFromChallenges}
                  className="text-sm"
                >
                  <Folder className="h-4 w-4 mr-2" />
                  Sync Missing Items
                </Button>
              </div>
            )}
          </div>
          {isPortfolioComplete && !isSharedView && (
            <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-green-800 mb-2">🎉 Portfolio Complete!</h3>
                  <p className="text-green-700">
                    You've completed all 20 challenges! Your portfolio is ready to share.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    onClick={async () => {
                      if (!user) {
                        toast({
                          title: "Error",
                          description: "You must be logged in to share your portfolio",
                          variant: "destructive",
                        });
                        return;
                      }
                      
                      // Find or create a portfolio entry to share
                      const { data: existingPortfolio, error: fetchError } = await supabase
                        .from('portfolios')
                        .select('id')
                        .eq('user_id', user.id)
                        .limit(1)
                        .maybeSingle();
                      
                      let portfolioId: string;
                      
                      if (existingPortfolio) {
                        portfolioId = existingPortfolio.id;
                      } else {
                        // Create a default portfolio entry for sharing
                        const { data: newPortfolio, error: createError } = await supabase
                          .from('portfolios')
                          .insert({
                            user_id: user.id,
                            title: 'My Portfolio',
                            category: 'challenge',
                          })
                          .select('id')
                          .single();
                        
                        if (createError || !newPortfolio) {
                          toast({
                            title: "Error",
                            description: "Failed to create portfolio entry",
                            variant: "destructive",
                          });
                          return;
                        }
                        
                        portfolioId = newPortfolio.id;
                      }
                      
                      await createPortfolioShare(portfolioId);
                    }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      // Create a comprehensive portfolio export
                      const userName = user?.user_metadata?.full_name || user?.email || "Student";
                      const currentDate = new Date().toLocaleDateString();
                      
                      let exportContent = `
COMPREHENSIVE STUDENT PORTFOLIO EXPORT
=====================================

Student: ${userName}
Export Date: ${currentDate}
Total Portfolio Items: ${portfolioItems.length}

DETAILED PORTFOLIO CONTENTS:
============================

`;

                      // Process each portfolio item with full details
                      for (let i = 0; i < portfolioItems.length; i++) {
                        const item = portfolioItems[i];
                        const itemNumber = i + 1;
                        
                        exportContent += `
${itemNumber}. ${item.title}
${'='.repeat(item.title.length + 3)}

Basic Information:
  • Category: ${item.category}
  • Evidence Type: ${item.evidence_type || 'Not specified'}
  • Date Completed: ${new Date(item.created_at).toLocaleDateString()}
  • Featured: ${item.is_featured ? 'Yes' : 'No'}

Project Description:
${item.description || 'No description provided'}

Student Reflection:
${item.reflection || 'No reflection provided'}

Submission Details:
  • Text Submission: ${item.submission_text || 'No text submission'}
  • Images Submitted: ${item.submission_images && item.submission_images.length > 0 ? 
    `${item.submission_images.length} file(s)` : 'None'}
  ${item.submission_images && item.submission_images.length > 0 ? 
    `\n  • Image Files:\n${item.submission_images.map((img, idx) => `    ${idx + 1}. ${img.includes('data:') ? 'Embedded image data' : img}`).join('\n')}` : ''}

Reflection Questions & Answers:
${item.reflection_questions ? 
  Object.entries(item.reflection_questions).map(([question, answer]) => 
    `  Q: ${question}\n  A: ${answer || 'No answer provided'}`
  ).join('\n\n') : 
  'No structured reflection questions available'}

${'─'.repeat(80)}

`;
                      }

                      exportContent += `
EXPORT SUMMARY:
===============
This comprehensive export includes all portfolio submissions, reflections, 
questions/answers, and media references. For full media files (videos, images), 
please access the original digital portfolio or contact the student directly.

Generated from Student Portfolio System
Export completed: ${new Date().toLocaleString()}
`;

                      const blob = new Blob([exportContent], { type: 'text/plain; charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${userName.replace(/\s+/g, '_')}_Complete_Portfolio_${new Date().toISOString().split('T')[0]}.txt`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Full Export
                  </Button>
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolioItems.map((item) => {
          const CategoryIcon = getCategoryIcon(item.category);
          
          return (
            <Card 
              key={item.portfolio_id || item.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                item.is_featured ? 'ring-2 ring-yellow-400' : ''
              }`}
              onClick={() => {
                setSelectedItem({
                  ...item,
                  user_name: user?.user_metadata?.full_name || user?.email || "Unknown User",
                  user_avatar: user?.user_metadata?.avatar_url
                });
                setShowEvidenceByDefault(false);
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <CategoryIcon className="h-5 w-5" />
                    <Badge variant={getCategoryColor(item.category) as any}>
                      {item.category}
                    </Badge>
                  </div>
                  {item.is_featured && (
                    <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  )}
                </div>
                <CardTitle className="text-lg">{item.title}</CardTitle>
                {item.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>
                )}
              </CardHeader>
              
              <CardContent>
                {item.image_url && (
                  <div className="mb-3">
                    <img 
                      src={item.image_url} 
                      alt={item.title}
                      className="w-full h-32 object-cover rounded border"
                    />
                  </div>
                )}
                
                {item.submission_images && item.submission_images.length > 0 && (
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-2">Submitted Content:</div>
                    <div className="grid grid-cols-2 gap-2">
                      {item.submission_images.map((fileUrl, index) => {
                        console.log('Portfolio file:', fileUrl, 'Type:', item.evidence_type);
                        
                        // Normalize URL and evidence type for case-insensitive comparison
                        const url = fileUrl || '';
                        const lower = url.toLowerCase();
                        const evidenceType = item.evidence_type?.toLowerCase?.() || '';
                        
                        // Detect file type more accurately - check extensions and data types
                        const isVideo = evidenceType === 'video' || 
                                       lower.includes('.mp4') || 
                                       lower.includes('.mov') || 
                                       lower.includes('.avi') || 
                                       lower.includes('.webm') ||
                                       lower.startsWith('data:video/');
                                       
                        const isDocument = lower.includes('.pdf') || 
                                         lower.includes('.doc') || 
                                         lower.includes('.docx') ||
                                         lower.startsWith('data:application/');
                                         
                        const isImage = lower.startsWith('data:image/') || 
                                      lower.includes('.jpg') ||
                                      lower.includes('.jpeg') ||
                                      lower.includes('.png') ||
                                      lower.includes('.gif');
                        
                        if (isVideo) {
                          return (
                            <div key={index} className="relative bg-gray-100 rounded border">
                              <video 
                                src={fileUrl}
                                className="w-full h-20 object-cover rounded"
                                controls
                                preload="metadata"
                              />
                              <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-1 rounded">
                                🎥
                              </div>
                            </div>
                          );
                        } else if (isDocument) {
                          return (
                            <div 
                              key={index}
                              className="w-full h-16 rounded border bg-blue-50 hover:bg-blue-100 flex flex-col items-center justify-center cursor-pointer transition-colors"
                              onClick={() => {
                                console.log('Opening document:', fileUrl);
                                // Try to open in new tab, fallback to download
                                 if (fileUrl.startsWith('data:')) {
                                   // For data URLs, create a blob and download
                                   const link = document.createElement('a');
                                   link.href = fileUrl;
                                   link.download = `document-${index + 1}`;
                                   link.click();
                                 } else {
                                   window.open(fileUrl, '_blank');
                                 }
                               }}
                             >
                               <ExternalLink className="h-4 w-4 text-blue-600" />
                               <span className="text-[10px] text-blue-700 font-medium mt-1">DOC</span>
                            </div>
                          );
                        } else if (isImage) {
                          return (
                            <div key={index} className="relative">
                              <img 
                                src={fileUrl} 
                                alt={`Evidence ${index + 1}`}
                              className="w-full h-16 object-cover rounded border"
                              onError={(e) => {
                                console.log('Image failed to load:', fileUrl);
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                        );
                        } else {
                          return (
                            <div key={index} className="w-full h-16 rounded border bg-muted/50 flex items-center justify-center">
                              <Badge variant="outline" className="text-xs">Unsupported file type</Badge>
                            </div>
                          );
                        }
                      })}
                    </div>
                    {item.submission_images.length > 4 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        +{item.submission_images.length - 4} more files
                      </p>
                    )}
                  </div>
                )}
                
                {item.reflection && (
                  <div className="mb-3">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      <span className="font-medium">Reflection:</span> {item.reflection}
                    </p>
                  </div>
                )}
                
                {item.evidence_type && (
                  <div className="mb-2">
                    <span 
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-muted cursor-pointer hover:bg-muted/80 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItem({
                          ...item,
                          user_name: user?.user_metadata?.full_name || user?.email || "Unknown User",
                          user_avatar: user?.user_metadata?.avatar_url
                        });
                        setShowEvidenceByDefault(true);
                      }}
                    >
                      {item.evidence_type === 'photo' && '📸 Photo Journal'}
                      {item.evidence_type === 'video' && '🎥 Video Documentation'}
                      {item.evidence_type === 'written' && '✍️ Written Journal'}
                      {item.evidence_type === 'social' && '📱 Social Media Post'}
                    </span>
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                </div>
              </CardContent>
            </Card>
            );
          })}
          </div>
        </TabsContent>

        <TabsContent value="reflections">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold mb-4">Mini Lesson Reflections</h3>
            <p className="text-muted-foreground">
              Review {isPublicView ? 'thoughtful responses' : 'your thoughtful responses'} from completed mini lessons
            </p>
          </div>
          
          {(isPublicView ? publicLoading : reflectionsLoading) ? (
            <div className="text-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading reflections...</p>
            </div>
          ) : (
            <>
              {Object.entries(reflections).length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No Reflections Yet</h3>
                  <p className="text-muted-foreground">
                    {isPublicView ? 'No lesson reflections available yet!' : 'Complete mini lessons to see your reflection responses here!'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {Object.entries(reflections).map(([lessonId, responses]) => (
                    <Card key={lessonId}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-primary" />
                          {getLessonTitle(parseInt(lessonId))}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(responses).map(([questionId, response], index) => (
                             <div key={questionId} className="space-y-3">
                               <div className="bg-primary/5 rounded-lg p-4 border-l-4 border-primary">
                                 <h5 className="text-sm font-semibold text-primary mb-2">Question:</h5>
                                 <p className="text-sm text-foreground leading-relaxed">
                                   {getLessonQuestion(parseInt(lessonId), questionId)}
                                 </p>
                                 <Badge variant="outline" className="text-xs mt-3">
                                   {response.length} characters
                                 </Badge>
                               </div>
                               <div className="bg-muted/50 rounded-lg p-4">
                                 <h5 className="text-sm font-semibold mb-2">{isPublicView ? 'Response:' : 'Your Response:'}</h5>
                                 <p className="text-sm whitespace-pre-wrap leading-relaxed">{response}</p>
                               </div>
                             </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </TabsContent>

        {!isPublicView && (
          <TabsContent value="peer-gallery">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-4">Peer Gallery</h3>
              <p className="text-muted-foreground">
                Explore and discuss submissions from other students
              </p>
            </div>
            <div className="space-y-6">
              {/* Group portfolio items by challenge */}
              {Object.entries(
                portfolioItems.reduce((acc, item) => {
                  if (item.challenge_id) {
                    const key = `challenge-${item.challenge_id}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(item);
                  }
                  return acc;
                }, {} as Record<string, any[]>)
              ).map(([challengeKey, items]) => {
                const firstItem = items[0];
                return (
                  <Card key={challengeKey} className="cursor-pointer hover:shadow-lg" 
                        onClick={() => {
                          setSelectedChallenge({ id: firstItem.challenge_id, title: firstItem.title });
                          setPeerGalleryOpen(true);
                        }}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        {firstItem.title} - Community Gallery
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        View and discuss submissions from other students
                      </p>
                    </CardHeader>
                    <CardContent>
                      <Button variant="outline" className="w-full">
                        <Users className="h-4 w-4 mr-2" />
                        View Peer Submissions
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
              
              {portfolioItems.filter(item => item.challenge_id).length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No Challenge Submissions Yet</h3>
                  <p className="text-muted-foreground">
                    Complete some challenges to access the peer gallery!
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Portfolio Detail Modal */}
      {selectedItem && (
        <PortfolioDetailModal
          isOpen={!!selectedItem}
          onClose={() => {
            setSelectedItem(null);
            setShowEvidenceByDefault(false);
          }}
          portfolio={selectedItem}
          showEvidenceByDefault={showEvidenceByDefault}
        />
      )}

      {/* Peer Gallery Modal */}
      {selectedChallenge && (
        <ChallengePeerGallery
          challenge={selectedChallenge}
          open={peerGalleryOpen}
          onOpenChange={setPeerGalleryOpen}
        />
      )}

      {/* Portfolio Share Modal */}
      <PortfolioShareModal
        open={shareModalOpen}
        onOpenChange={setShareModalOpen}
      />
    </>
  );
};