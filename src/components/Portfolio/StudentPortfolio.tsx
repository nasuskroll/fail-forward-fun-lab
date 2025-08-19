import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePortfolio } from "@/hooks/usePortfolio";
import { useLessonReflections } from "@/hooks/useLessonReflections";
import { ChallengePeerGallery } from "@/components/Challenges/ChallengePeerGallery";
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
  isSharedView?: boolean;
}

export const StudentPortfolio = ({ isSharedView = false }: StudentPortfolioProps) => {
  const { portfolioItems, loading, toggleFeatured, syncPortfolioFromChallenges } = usePortfolio();
  const { getGroupedReflections, loading: reflectionsLoading } = useLessonReflections();
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [peerGalleryOpen, setPeerGalleryOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const isPortfolioComplete = portfolioItems.length >= 20;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'challenge':
        return Target;
      case 'lesson':
        return BookOpen;
      default:
        return Trophy;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'challenge':
        return 'success';
      case 'lesson':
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
        <TabsList className="grid w-full grid-cols-3 max-w-lg mx-auto mb-8">
          <TabsTrigger value="my-portfolio" className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            Portfolio
          </TabsTrigger>
          <TabsTrigger value="reflections" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Reflections
          </TabsTrigger>
          <TabsTrigger value="peer-gallery" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Peer Gallery
          </TabsTrigger>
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
              <Button 
                variant="outline" 
                onClick={syncPortfolioFromChallenges}
                className="text-sm"
              >
                <Folder className="h-4 w-4 mr-2" />
                Sync Missing Items
              </Button>
            )}
          </div>
          {isPortfolioComplete && !isSharedView && (
            <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-green-800 mb-2">🎉 Portfolio Complete!</h3>
                  <p className="text-green-700">
                    You've completed all 20 challenges! Your portfolio is ready to share with colleges and employers.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      const portfolioUrl = `${window.location.origin}/?tab=portfolio&share=${btoa(user?.id || 'anonymous')}`;
                      navigator.clipboard.writeText(portfolioUrl);
                      toast({
                        title: "Portfolio link copied!",
                        description: "Share this link with colleges and employers.",
                      });
                    }}
                  >
                    <Link className="h-4 w-4 mr-2" />
                    Copy Link
                  </Button>
                  <Button
                    onClick={() => {
                      const portfolioData = JSON.stringify(portfolioItems.map(item => ({
                        title: item.title,
                        description: item.description,
                        category: item.category,
                        evidence_type: item.evidence_type,
                        reflection: item.reflection,
                        submission_images: item.submission_images,
                        created_at: item.created_at
                      })), null, 2);
                      const blob = new Blob([portfolioData], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'portfolio-export.json';
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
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
              key={item.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                item.is_featured ? 'ring-2 ring-yellow-400' : ''
              }`}
              onClick={() => setSelectedItem(item)}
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
                        
                        // Detect file type more accurately - check extensions and data types
                        const isVideo = item.evidence_type === 'video' || 
                                       fileUrl.includes('.mp4') || 
                                       fileUrl.includes('.mov') || 
                                       fileUrl.includes('.avi') || 
                                       fileUrl.includes('.webm') ||
                                       fileUrl.startsWith('data:video/');
                                       
                        const isDocument = fileUrl.includes('.pdf') || 
                                         fileUrl.includes('.doc') || 
                                         fileUrl.includes('.docx') ||
                                         fileUrl.startsWith('data:application/');
                                         
                        const isImage = fileUrl.startsWith('data:image/') || 
                                      fileUrl.includes('.jpg') ||
                                      fileUrl.includes('.jpeg') ||
                                      fileUrl.includes('.png') ||
                                      fileUrl.includes('.gif') ||
                                      (!isVideo && !isDocument);
                        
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
                        }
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
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-muted">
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
              Review your thoughtful responses from completed mini lessons
            </p>
          </div>
          
          {reflectionsLoading ? (
            <div className="text-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading your reflections...</p>
            </div>
          ) : (
            <>
              {Object.entries(getGroupedReflections()).length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No Reflections Yet</h3>
                  <p className="text-muted-foreground">
                    Complete mini lessons to see your reflection responses here!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                  {Object.entries(getGroupedReflections()).map(([lessonId, responses]) => (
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
                                 <h5 className="text-sm font-semibold mb-2">Your Response:</h5>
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
      </Tabs>

      {/* Portfolio Item Detail Modal */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedItem && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <DialogTitle>{selectedItem.title}</DialogTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleFeatured(selectedItem.id, !selectedItem.is_featured)}
                  >
                    <Star className={`h-4 w-4 mr-1 ${
                      selectedItem.is_featured ? 'text-yellow-500 fill-yellow-500' : ''
                    }`} />
                    {selectedItem.is_featured ? 'Unfeature' : 'Feature'}
                  </Button>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant={getCategoryColor(selectedItem.category) as any}>
                    {selectedItem.category}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(selectedItem.created_at), { addSuffix: true })}
                  </span>
                </div>

                {selectedItem.description && (
                  <div>
                    <h4 className="font-medium mb-2">Description</h4>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {selectedItem.description}
                    </p>
                  </div>
                )}

                {selectedItem.image_url && (
                  <div>
                    <h4 className="font-medium mb-2">Documentation</h4>
                    <img 
                      src={selectedItem.image_url} 
                      alt={selectedItem.title}
                      className="w-full max-h-96 object-contain rounded border"
                    />
                  </div>
                )}

                 {selectedItem.submission_images && selectedItem.submission_images.length > 0 && (
                   <div>
                     <h4 className="font-medium mb-2">Evidence Submissions</h4>
                     <div className="grid grid-cols-1 gap-3">
                        {selectedItem.submission_images.map((content, index) => {
                          const fileExtension = content.split('.').pop()?.toLowerCase() || '';
                          // Check both file extension and MIME type for base64 data
                          const isVideo = ['mp4', 'mov', 'avi', 'webm', 'mkv'].includes(fileExtension) || 
                                         content.startsWith('data:video/') || 
                                         selectedItem.evidence_type === 'video';
                          const isDocument = ['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(fileExtension) ||
                                           content.startsWith('data:application/pdf') ||
                                           content.startsWith('data:application/msword') ||
                                           content.startsWith('data:application/vnd.openxmlformats-officedocument');
                         
                         // Handle video content
                         if (isVideo) {
                           return (
                             <div key={index} className="space-y-2">
                               <div className="flex items-center gap-2 text-sm font-medium">
                                 🎥 Video Documentation {index + 1}
                               </div>
                               <video 
                                 src={content}
                                 className="w-full max-h-96 object-contain rounded border"
                                 controls
                                 preload="metadata"
                               />
                             </div>
                           );
                         }
                         
                         // Handle written journal entries (data URLs with text)
                         if (content.startsWith('data:text') || selectedItem.evidence_type === 'written') {
                           try {
                             const textContent = content.startsWith('data:text') 
                               ? decodeURIComponent(content.split(',')[1])
                               : content;
                             return (
                               <div key={index} className="space-y-2">
                                 <div className="flex items-center gap-2 text-sm font-medium">
                                   ✍️ Journal Entry {index + 1}
                                 </div>
                                 <div className="bg-muted/30 rounded-lg p-4 border">
                                   <pre className="whitespace-pre-wrap text-sm text-foreground font-sans">
                                     {textContent}
                                   </pre>
                                 </div>
                               </div>
                             );
                           } catch (error) {
                             return (
                               <div key={index} className="space-y-2">
                                 <div className="flex items-center gap-2 text-sm font-medium">
                                   ✍️ Journal Entry {index + 1}
                                 </div>
                                 <div className="bg-muted/30 rounded-lg p-4 border">
                                   <p className="text-sm text-foreground">
                                     {content}
                                   </p>
                                 </div>
                               </div>
                             );
                           }
                          }
                          
                          // Handle document files
                          if (isDocument) {
                            return (
                              <div key={index} className="space-y-2">
                                <div className="flex items-center gap-2 text-sm font-medium">
                                  📄 Document {index + 1} ({fileExtension.toUpperCase()})
                                </div>
                                <div 
                                  className="bg-muted/30 rounded-lg p-8 border cursor-pointer hover:bg-muted/40 transition-colors"
                                  onClick={() => window.open(content, '_blank')}
                                >
                                  <div className="text-center">
                                    <ExternalLink className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                                    <p className="text-sm font-medium">Click to open {fileExtension.toUpperCase()} document</p>
                                    <p className="text-xs text-muted-foreground mt-1">Opens in new tab</p>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          
                          // Handle social media posts or links
                          if (content.startsWith('http') && (content.includes('tiktok') || content.includes('instagram') || content.includes('twitter') || content.includes('youtube') || selectedItem.evidence_type === 'social')) {
                           return (
                             <div key={index} className="space-y-2">
                               <div className="flex items-center gap-2 text-sm font-medium">
                                 📱 Social Media Post {index + 1}
                               </div>
                               <div className="bg-muted/30 rounded-lg p-4 border">
                                 <a 
                                   href={content} 
                                   target="_blank" 
                                   rel="noopener noreferrer"
                                   className="text-primary hover:underline flex items-center gap-2"
                                 >
                                   🔗 View Social Media Post
                                   <ExternalLink className="h-4 w-4" />
                                 </a>
                               </div>
                             </div>
                           );
                         }
                         
                         // Handle regular images
                         return (
                           <div key={index} className="space-y-2">
                             <div className="flex items-center gap-2 text-sm font-medium">
                               📸 Photo Evidence {index + 1}
                             </div>
                             <img 
                               src={content} 
                               alt={`Evidence ${index + 1}`}
                               className="w-full max-h-96 object-contain rounded border"
                             />
                           </div>
                         );
                       })}
                     </div>
                   </div>
                 )}

                {selectedItem.evidence_type && (
                  <div>
                    <h4 className="font-medium mb-2">Evidence Type</h4>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-muted">
                      {selectedItem.evidence_type === 'photo' && '📸 Photo Journal'}
                      {selectedItem.evidence_type === 'video' && '🎥 Video Documentation'}
                      {selectedItem.evidence_type === 'written' && '✍️ Written Journal'}
                      {selectedItem.evidence_type === 'social' && '📱 Social Media Post'}
                    </span>
                  </div>
                )}

                {selectedItem.reflection && (
                  <div>
                    <h4 className="font-medium mb-2">Reflection</h4>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {selectedItem.reflection}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Peer Gallery Modal */}
      {selectedChallenge && (
        <ChallengePeerGallery
          challenge={selectedChallenge}
          open={peerGalleryOpen}
          onOpenChange={setPeerGalleryOpen}
        />
      )}
    </>
  );
};