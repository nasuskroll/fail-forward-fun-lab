import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Users, MessageSquare, Send } from "lucide-react";
import { useChallengeProgress } from "@/hooks/useChallengeProgress";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";

// Import challenge data to get titles
const challengeCategories = {
  sales: {
    challenges: [
      { id: 1, title: "Turn $20 into $200 in 1 Hour" },
      { id: 2, title: "Sell Lemonade & Then the Empty Cups" },
      { id: 3, title: "Trade a paperclip up as many times as possible within an hour" },
      { id: 4, title: "Barter a pack of Starburst for a full breakfast" },
      { id: 5, title: "Collect as many food donations as possible in an hour and host a party" },
      { id: 6, title: "Sell an item you own but no longer use, documenting how price negotiation played a role" },
      { id: 7, title: "Buy a thrift store item and resell it for a profit within 24 hours" },
      { id: 8, title: "Create and sell a simple product (stickers, keychains, handmade bracelets, etc.)" },
      { id: 9, title: "Partner with a local business to sell their product on commission" },
      { id: 10, title: "Sell digital products (e.g., a guide, template, or printable)" },
      { id: 11, title: "Try to get people to donate to a cause of your choice using only your pitch" },
      { id: 12, title: "Offer a service (e.g., car wash, dog walking, tutoring) and generate at least $50" }
    ]
  },
  marketing: {
    challenges: [
      { id: 13, title: "Post content daily for a week, analyzing engagement and making data-driven adjustments" },
      { id: 14, title: "Attempt to get a verified celebrity to respond to your social media post in an hour" },
      { id: 15, title: "Create a viral challenge and get as many people as possible to participate" },
      { id: 16, title: "Run a one-day contest to grow social media engagement" },
      { id: 17, title: "Get as many strangers as possible to take selfies with you and post with a set hashtag" },
      { id: 18, title: "Create a meme related to entrepreneurship and track its shares" },
      { id: 19, title: "Make a product advertisement video and compare engagement between different styles" },
      { id: 20, title: "Get people to trade shirts with you (goal: trade five times)" },
      { id: 21, title: "Generate 100 likes/comments on a single post within 24 hours" },
      { id: 22, title: "Grow a brand-new social media account to 1000+ followers within a week" },
      { id: 23, title: "Interview a local entrepreneur and post it as a short-form video" },
      { id: 24, title: "Create a series of \"entrepreneur tip of the day\" posts for one week" },
      { id: 25, title: "A/B test two pieces of content and compare the results" }
    ]
  },
  networking: {
    challenges: [
      { id: 26, title: "Get as many verified celebrities on the phone as possible in an hour" },
      { id: 27, title: "Negotiate a discount at a store and document the experience" },
      { id: 28, title: "Convince a stranger to lend you a unique item for 24 hours" },
      { id: 29, title: "Collect ten semi-ridiculous items from strangers" },
      { id: 30, title: "Convince a local business to sponsor a mini-event or giveaway" },
      { id: 31, title: "Partner with an influencer or small business to cross-promote on social media" },
      { id: 32, title: "Find a mentor and document a 15-minute conversation with them about entrepreneurship" },
      { id: 33, title: "Pitch yourself to be featured on someone else's platform" }
    ]
  },
  creativity: {
    challenges: [
      { id: 34, title: "Complete a 1000-piece puzzle in one hour using only teamwork and strategy" },
      { id: 35, title: "Use AI tools to generate an innovative business idea and pitch it" },
      { id: 36, title: "Reverse-engineer a failed social media campaign and improve it" },
      { id: 37, title: "Design and launch a one-day marketing stunt that captures attention" },
      { id: 38, title: "Host a pop-up experience that markets an imaginary product" },
      { id: 39, title: "Create a humorous fake product and make a commercial for it" },
      { id: 40, title: "Build a mini escape room experience using items from your house" }
    ]
  }
};

const getChallengeTitle = (challengeId: number): string => {
  for (const category of Object.values(challengeCategories)) {
    const challenge = category.challenges.find(c => c.id === challengeId);
    if (challenge) {
      return challenge.title;
    }
  }
  return `Challenge ${challengeId}`;
};

interface Submission {
  id: string;
  user_id: string;
  submission_text: string;
  submission_images: string[];
  submission_files?: string[];
  reflection: string;
  evidence_type: string;
  completed_at: string;
  profiles?: {
    full_name?: string;
    username?: string;
  };
}

interface Comment {
  id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
  profiles?: {
    full_name?: string;
    username?: string;
  };
}

interface ChallengePeerGalleryProps {
  challenge: {
    id: number;
    title: string;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ChallengePeerGallery = ({ 
  challenge, 
  open, 
  onOpenChange 
}: ChallengePeerGalleryProps) => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const { getChallengeSubmissions } = useChallengeProgress();

  useEffect(() => {
    if (open) {
      loadSubmissions();
    }
  }, [open, challenge.id]);

  useEffect(() => {
    if (selectedSubmission) {
      loadComments();
    }
  }, [selectedSubmission]);

  const loadSubmissions = async () => {
    setLoading(true);
    const data = await getChallengeSubmissions(challenge.id);
    setSubmissions(data as Submission[]);
    setLoading(false);
  };

  const loadComments = async () => {
    if (!selectedSubmission) return;
    
    setLoadingComments(true);
    
    // Fetch comments first
    const { data: commentsData } = await supabase
      .from('challenge_comments')
      .select('id, user_id, comment_text, created_at')
      .eq('challenge_completion_id', selectedSubmission.id)
      .order('created_at', { ascending: true });
    
    if (!commentsData || commentsData.length === 0) {
      setComments([]);
      setLoadingComments(false);
      return;
    }

    // Fetch commenter profiles separately
    const commenterIds = [...new Set(commentsData.map(c => c.user_id))];
    const { data: commenterProfiles } = await supabase
      .from('profiles')
      .select('id, full_name, username')
      .in('id', commenterIds);

    // Merge profile data into comments
    const commentsWithProfiles = commentsData.map(comment => ({
      ...comment,
      profiles: commenterProfiles?.find(p => p.id === comment.user_id)
    }));
    
    setComments(commentsWithProfiles as Comment[]);
    setLoadingComments(false);
  };

  const getInitials = (submission: Submission) => {
    if (submission.profiles?.full_name) {
      const names = submission.profiles.full_name.split(' ');
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase();
      }
      return submission.profiles.full_name.substring(0, 2).toUpperCase();
    }
    if (submission.profiles?.username) {
      return submission.profiles.username.substring(0, 2).toUpperCase();
    }
    return "??";
  };

  const getDisplayName = (submission: Submission) => {
    if (submission.profiles?.full_name) {
      return submission.profiles.full_name;
    }
    if (submission.profiles?.username) {
      return submission.profiles.username;
    }
    return "Anonymous Student";
  };

  const getCommentInitials = (comment: Comment) => {
    if (comment.profiles?.full_name) {
      const names = comment.profiles.full_name.split(' ');
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase();
      }
      return comment.profiles.full_name.substring(0, 2).toUpperCase();
    }
    if (comment.profiles?.username) {
      return comment.profiles.username.substring(0, 2).toUpperCase();
    }
    return "??";
  };

  const getCommentDisplayName = (comment: Comment) => {
    if (comment.profiles?.full_name) {
      return comment.profiles.full_name;
    }
    if (comment.profiles?.username) {
      return comment.profiles.username;
    }
    return "Anonymous Student";
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedSubmission) return;
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('challenge_comments')
      .insert([{
        user_id: user.id,
        challenge_completion_id: selectedSubmission.id,
        comment_text: newComment.trim()
      }]);

    if (!error) {
      setNewComment("");
      loadComments();
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <div className="flex items-center justify-center p-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading peer submissions...</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Peer Gallery: {getChallengeTitle(challenge.id)}
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-4 h-[70vh]">
          {/* Submissions List */}
          <div className="w-1/3 overflow-y-auto border-r pr-4">
            <div className="space-y-3">
              {submissions.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No submissions yet. Be the first to share your experience!
                </p>
              ) : (
                submissions.map((submission) => (
                  <Card 
                    key={submission.id}
                    className={`cursor-pointer transition-colors hover:bg-accent ${
                      selectedSubmission?.id === submission.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedSubmission(submission)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(submission)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {getDisplayName(submission)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(submission.completed_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                      {submission.submission_text}
                      </p>
                      {submission.submission_images?.length > 0 && (
                        <Badge variant="secondary" className="mt-2">
                          {submission.submission_images.length} file{submission.submission_images.length !== 1 ? 's' : ''}
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Selected Submission Detail */}
          <div className="flex-1 overflow-y-auto">
            {selectedSubmission ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      {getInitials(selectedSubmission)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">
                      {getDisplayName(selectedSubmission)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Completed {formatDistanceToNow(new Date(selectedSubmission.completed_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-2">Submission</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {selectedSubmission.submission_text}
                  </p>
                </div>

                {selectedSubmission.submission_images?.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Evidence Documentation</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedSubmission.submission_images?.map((image, index) => {
                        const fileName = image.split('/').pop() || '';
                        const isVideo = selectedSubmission.evidence_type === 'video' || 
                                       fileName.includes('.mp4') || fileName.includes('.mov') || 
                                       fileName.includes('.avi') || fileName.includes('.webm') ||
                                       fileName.includes('.MP4') || fileName.includes('.MOV');
                        
                        if (isVideo) {
                          return (
                            <video 
                              key={`video-${index}`}
                              src={image}
                              className="w-full h-32 object-cover rounded border"
                              controls
                              preload="metadata"
                            />
                          );
                        }
                        
                        return (
                          <img 
                            key={`image-${index}`}
                            src={image} 
                            alt={`Submission image ${index + 1}`}
                            className="w-full h-32 object-cover rounded border cursor-pointer hover:opacity-90"
                            onClick={() => window.open(image, '_blank')}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-medium mb-2">Reflection</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {selectedSubmission.reflection}
                  </p>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Discussion
                  </h4>
                  
                  <div className="space-y-3 mb-4 max-h-40 overflow-y-auto">
                    {loadingComments ? (
                      <div className="text-center text-sm text-muted-foreground">Loading comments...</div>
                    ) : comments.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No comments yet. Be the first to share your thoughts!
                      </p>
                    ) : (
                      comments.map((comment) => (
                        <div key={comment.id} className="bg-muted/30 p-3 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">
                                {getCommentInitials(comment)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium">
                              {getCommentDisplayName(comment)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm">{comment.comment_text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Share your thoughts, ask questions, or offer insights..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-1"
                      rows={2}
                    />
                    <Button 
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      size="sm"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select a submission to view details and join the discussion</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};