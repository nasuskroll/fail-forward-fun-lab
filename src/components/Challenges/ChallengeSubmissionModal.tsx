import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, X, Camera, Video, FileText, Share2 } from "lucide-react";
import { useChallengeProgress } from "@/hooks/useChallengeProgress";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from "@/hooks/use-toast";

interface ChallengeSubmissionModalProps {
  challenge: {
    id: number;
    title: string;
    mission: string;
    why: string;
    document: string;
    category?: string;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: () => void;
}

const evidenceTypes = [
  { value: "written", label: "Written Journal Entry", icon: FileText, acceptedFiles: ".pdf,.doc,.docx,.txt", fileRequirement: "optional" },
  { value: "photo", label: "Photo Journal", icon: Camera, acceptedFiles: "image/*", fileRequirement: "required" },
  { value: "video", label: "Video Documentation", icon: Video, acceptedFiles: "video/*", fileRequirement: "required" },
  { value: "social", label: "Social Media Post", icon: Share2, acceptedFiles: "image/*,video/*", fileRequirement: "optional" }
];

const reflectionQuestions = [
  { id: "expected_vs_actual", question: "What did you expect to happen, and what actually happened?" },
  { id: "mistakes_learned", question: "What did you learn from your mistakes or missteps?" },
  { id: "comfort_zone", question: "What part of the challenge pushed you out of your comfort zone?" },
  { id: "plan_changes", question: "How did your plan change as the challenge went on?" },
  { id: "differently_next_time", question: "What would you do differently next time — or not at all?" },
  { id: "others_reactions", question: "How did others react to your idea or approach?" },
  { id: "real_world_skill", question: "What real-world skill did this challenge help you practice?" },
  { id: "surprises", question: "What surprised you most — about people, or yourself?" },
  { id: "failure_growth", question: "How did failure help you grow in this challenge?" },
  { id: "personal_insight", question: "What personal insight did you gain from this experience?" }
];

export const ChallengeSubmissionModal = ({ 
  challenge, 
  open, 
  onOpenChange, 
  onComplete 
}: ChallengeSubmissionModalProps) => {
  const [submissionText, setSubmissionText] = useState("");
  const [submissionFiles, setSubmissionFiles] = useState<Array<{file: File, preview: string, type: 'image' | 'video' | 'other'}>>([]);
  const [evidenceType, setEvidenceType] = useState<string>("");
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [reflectionAnswers, setReflectionAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { markChallengeComplete } = useChallengeProgress();
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const fileType = file.type.startsWith('image/') ? 'image' : 
                        file.type.startsWith('video/') ? 'video' : 'other';
        
        // Create preview URL for display only
        const previewUrl = URL.createObjectURL(file);
        setSubmissionFiles(prev => [...prev, {
          file,
          preview: previewUrl,
          type: fileType
        }]);
      });
    }
  };

  const removeFile = (index: number) => {
    setSubmissionFiles(prev => {
      const fileToRemove = prev[index];
      // Clean up the object URL to prevent memory leaks
      if (fileToRemove?.preview.startsWith('blob:')) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const toggleReflectionQuestion = (questionId: string) => {
    setSelectedQuestions(prev => 
      prev.includes(questionId) 
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  const updateReflectionAnswer = (questionId: string, answer: string) => {
    setReflectionAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const getSelectedEvidenceType = () => {
    return evidenceTypes.find(type => type.value === evidenceType);
  };

  const isFormValid = () => {
    const selectedType = getSelectedEvidenceType();
    const hasRequiredFiles = selectedType?.fileRequirement === "required" ? submissionFiles.length > 0 : true;
    const hasAnsweredQuestions = selectedQuestions.length > 0 && selectedQuestions.every(q => reflectionAnswers[q]?.trim());
    
    return submissionText.trim() && evidenceType && hasRequiredFiles && hasAnsweredQuestions;
  };

  const handleSubmit = async () => {
    console.log('Starting challenge submission...');
    console.log('Form validation:', isFormValid());
    console.log('Challenge ID:', challenge.id);
    console.log('Challenge category:', challenge.category);
    
    if (!isFormValid()) {
      console.log('Form validation failed');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Combine all reflection answers into one string
      const combinedReflection = selectedQuestions
        .map(questionId => {
          const question = reflectionQuestions.find(q => q.id === questionId);
          return `${question?.question}\n${reflectionAnswers[questionId]}\n`;
        })
        .join('\n');
      
      // Upload files to storage with proper error handling
      let fileUrls: string[] = [];
      let uploadErrors: string[] = [];

      if (submissionFiles.length > 0) {
        // Calculate total size before upload
        const totalSize = submissionFiles.reduce((sum, item) => sum + item.file.size, 0);
        const maxTotalSize = 200 * 1024 * 1024; // 200MB total per submission

        if (totalSize > maxTotalSize) {
          toast({
            title: "Files Too Large",
            description: `Total file size (${(totalSize / 1024 / 1024).toFixed(2)}MB) exceeds 200MB limit. Please reduce file sizes or number of files.`,
            variant: "destructive"
          });
          setIsSubmitting(false);
          return;
        }

        for (const item of submissionFiles) {
          try {
            // Validate file size based on file type
            const isVideo = item.file.type.startsWith('video/');
            const maxFileSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024; // 50MB for videos (free tier max), 10MB for others
            const maxSizeLabel = isVideo ? '50MB' : '10MB';

            if (item.file.size > maxFileSize) {
              uploadErrors.push(`${item.file.name} is too large (max ${maxSizeLabel})`);
              console.error(`File too large: ${item.file.name} (${(item.file.size / 1024 / 1024).toFixed(2)}MB)`);
              continue;
            }

            // Create folder name based on challenge and evidence type
            const folder = `challenge-${challenge.id}-${evidenceType}`;
            const fileExt = item.file.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
            const filePath = `${folder}/${fileName}`;

            console.log(`Uploading file: ${fileName} (${(item.file.size / 1024).toFixed(2)}KB)`);

            const { data, error: uploadError } = await supabase.storage
              .from('challenge-submissions')
              .upload(filePath, item.file, {
                cacheControl: '3600',
                upsert: false
              });

            if (uploadError) {
              console.error('Upload error:', uploadError);
              uploadErrors.push(`${item.file.name}: ${uploadError.message}`);
              continue;
            }

            // Get public URL
            const { data: urlData } = supabase.storage
              .from('challenge-submissions')
              .getPublicUrl(filePath);

            if (urlData?.publicUrl) {
              fileUrls.push(urlData.publicUrl);
              console.log('Successfully uploaded:', fileName, 'URL:', urlData.publicUrl);
            } else {
              uploadErrors.push(`${item.file.name}: Could not get public URL`);
            }
          } catch (error) {
            console.error('Upload exception:', error);
            uploadErrors.push(`${item.file.name}: Upload failed`);
          }
        }

        // Check if required files failed
        const selectedType = getSelectedEvidenceType();
        if (selectedType?.fileRequirement === 'required' && fileUrls.length === 0) {
          toast({
            title: "Upload Failed",
            description: uploadErrors.join(', ') || "All files failed to upload. Please try again.",
            variant: "destructive"
          });
          setIsSubmitting(false);
          return;
        }

        // Warn about partial failures
        if (uploadErrors.length > 0) {
          toast({
            title: uploadErrors.length === submissionFiles.length ? "Upload Failed" : "Some Files Failed",
            description: fileUrls.length > 0 
              ? `${fileUrls.length} uploaded, ${uploadErrors.length} failed` 
              : uploadErrors.slice(0, 2).join(', '),
            variant: uploadErrors.length === submissionFiles.length ? "destructive" : "default"
          });
          
          // If ALL files failed for a required type, stop submission
          if (selectedType?.fileRequirement === 'required' && fileUrls.length === 0) {
            setIsSubmitting(false);
            return;
          }
        } else if (fileUrls.length > 0) {
          console.log(`Successfully uploaded ${fileUrls.length} file(s)`);
        }
      }

      console.log('Final fileUrls to save:', fileUrls);
      
      console.log('Calling markChallengeComplete with:', {
        challengeId: challenge.id,
        submissionText,
        fileUrls: fileUrls.length,
        reflectionLength: combinedReflection.length,
        evidenceType,
        category: challenge.category
      });
      
      const success = await markChallengeComplete(
        challenge.id,
        submissionText,
        fileUrls,
        combinedReflection,
        evidenceType,
        challenge.category
      );

      console.log('markChallengeComplete result:', success);

      if (success) {
        console.log('Submission successful, clearing form...');
        setSubmissionText("");
        setSubmissionFiles([]);
        setEvidenceType("");
        setSelectedQuestions([]);
        setReflectionAnswers({});
        onComplete();
        onOpenChange(false);
      } else {
        console.log('Submission failed');
      }
    } catch (error) {
      console.error('Error during submission:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Complete Challenge: {challenge.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Mission:</h3>
            <p className="text-muted-foreground">{challenge.mission}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Documentation Requirements:</h3>
            <p className="text-muted-foreground">{challenge.document}</p>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="evidenceType">Submission Type *</Label>
              <Select value={evidenceType} onValueChange={setEvidenceType}>
                <SelectTrigger>
                  <SelectValue placeholder="How will you document this challenge?" />
                </SelectTrigger>
                <SelectContent>
                  {evidenceTypes.map((type) => {
                    const IconComponent = type.icon;
                    return (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="submission">Your Submission *</Label>
              <Textarea
                id="submission"
                placeholder="Describe what you did, what happened, your approach, etc..."
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                className="min-h-[100px]"
              />
            </div>

            {evidenceType && (
              <div>
                <Label htmlFor="files">
                  Upload Files {getSelectedEvidenceType()?.fileRequirement === "required" ? "*" : "(optional)"}
                </Label>
                <div className="text-sm text-muted-foreground mb-2">
                  {getSelectedEvidenceType()?.value === "photo" && "Upload 3-5 images for your photo journal (max 10MB each)"}
                  {getSelectedEvidenceType()?.value === "video" && "Upload your video documentation (max 50MB each)"}
                  {getSelectedEvidenceType()?.value === "written" && "Upload supporting documents if needed (max 10MB each)"}
                  {getSelectedEvidenceType()?.value === "social" && "Upload multiple photos/videos from your social media post (max 50MB for videos, 10MB for images)"}
                  <span className="block mt-1">Total submission limit: 200MB</span>
                </div>
                <Input
                  id="files"
                  type="file"
                  accept={getSelectedEvidenceType()?.acceptedFiles}
                  multiple
                  onChange={handleFileUpload}
                  className="cursor-pointer"
                />
                
                {submissionFiles.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {submissionFiles.map((item, index) => (
                      <div key={index} className="relative">
                        {item.type === 'video' ? (
                          <video 
                            src={item.preview} 
                            className="w-full h-20 object-cover rounded border"
                            controls
                          />
                        ) : item.type === 'image' ? (
                          <img 
                            src={item.preview} 
                            alt={`Upload ${index + 1}`}
                            className="w-full h-20 object-cover rounded border"
                          />
                        ) : (
                          <div className="w-full h-20 flex items-center justify-center bg-muted rounded border">
                            <FileText className="h-6 w-6" />
                            <span className="text-xs ml-1">{item.file.name}</span>
                          </div>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          className="absolute top-1 right-1 h-5 w-5 p-0"
                          onClick={() => removeFile(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="text-sm text-muted-foreground mt-1">
                  Files uploaded: {submissionFiles.length}
                </div>
              </div>
            )}

            <div>
              <Label>Reflection Questions *</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Select the questions you'd like to answer by clicking the dots, then provide your responses.
              </p>
              <div className="space-y-3">
                {reflectionQuestions.map((question) => (
                  <div key={question.id} className="space-y-2">
                    <div 
                      className="flex items-start gap-3 cursor-pointer p-2 rounded hover:bg-muted/50"
                      onClick={() => toggleReflectionQuestion(question.id)}
                    >
                      <div 
                        className={`w-3 h-3 rounded-full border-2 mt-1 flex-shrink-0 ${
                          selectedQuestions.includes(question.id) 
                            ? 'bg-primary border-primary' 
                            : 'border-muted-foreground'
                        }`}
                      />
                      <p className="text-sm">{question.question}</p>
                    </div>
                    {selectedQuestions.includes(question.id) && (
                      <Textarea
                        placeholder="Your response..."
                        value={reflectionAnswers[question.id] || ""}
                        onChange={(e) => updateReflectionAnswer(question.id, e.target.value)}
                        className="ml-6 min-h-[80px]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!isFormValid() || isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Complete Challenge"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};