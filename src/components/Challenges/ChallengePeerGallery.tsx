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

interface Submission {
  id: string;
  user_id: string;
  submission_text: string;
  submission_images: string[];
  submission_files?: string[];
  reflection: string;
  evidence_type: string;
  completed_at: string;
}

interface Comment {
  id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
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
    const { data } = await supabase
      .from('challenge_comments')
      .select('*')
      .eq('challenge_completion_id', selectedSubmission.id)
      .order('created_at', { ascending: true });
    
    setComments(data || []);
    setLoadingComments(false);
  };

  const getInitials = (userId: string) => {
    return userId.substring(0, 2).toUpperCase();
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
            Peer Gallery: {challenge.title}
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
                            {getInitials(submission.user_id)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            Student {submission.user_id.substring(0, 8)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(submission.completed_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                      {submission.submission_text}
                      </p>
                      {(submission.submission_images?.length > 0 || submission.submission_files?.length > 0) && (
                        <Badge variant="secondary" className="mt-2">
                          {(submission.submission_images?.length || 0) + (submission.submission_files?.length || 0)} file{((submission.submission_images?.length || 0) + (submission.submission_files?.length || 0)) !== 1 ? 's' : ''}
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
                      {getInitials(selectedSubmission.user_id)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">
                      Student {selectedSubmission.user_id.substring(0, 8)}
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

                {(selectedSubmission.submission_images?.length > 0 || selectedSubmission.submission_files?.length > 0) && (
                  <div>
                    <h4 className="font-medium mb-2">Evidence Documentation</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedSubmission.submission_images?.map((image, index) => (
                        <img 
                          key={`image-${index}`}
                          src={image} 
                          alt={`Submission image ${index + 1}`}
                          className="w-full h-32 object-cover rounded border cursor-pointer hover:opacity-90"
                          onClick={() => window.open(image, '_blank')}
                        />
                      ))}
                      {selectedSubmission.submission_files?.map((file, index) => {
                        const isVideo = selectedSubmission.evidence_type === 'video' || 
                                       file.includes('.mp4') || file.includes('.mov') || 
                                       file.includes('.avi') || file.includes('.webm');
                        
                        if (isVideo) {
                          return (
                            <video 
                              key={`video-${index}`}
                              src={file}
                              className="w-full h-32 object-cover rounded border"
                              controls
                              preload="metadata"
                            />
                          );
                        }
                        
                        return (
                          <div 
                            key={`file-${index}`}
                            className="w-full h-32 rounded border bg-blue-50 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-100"
                            onClick={() => window.open(file, '_blank')}
                          >
                            <span className="text-2xl mb-1">📄</span>
                            <span className="text-sm font-medium">File {index + 1}</span>
                          </div>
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
                                {getInitials(comment.user_id)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium">
                              Student {comment.user_id.substring(0, 8)}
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