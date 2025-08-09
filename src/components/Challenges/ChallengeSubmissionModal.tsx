import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, X, Camera, Video, FileText } from "lucide-react";
import { useChallengeProgress } from "@/hooks/useChallengeProgress";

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
  { value: "photo", label: "Photo Journal", icon: Camera },
  { value: "video", label: "Video Documentation", icon: Video },
  { value: "written", label: "Written Report", icon: FileText }
];

export const ChallengeSubmissionModal = ({ 
  challenge, 
  open, 
  onOpenChange, 
  onComplete 
}: ChallengeSubmissionModalProps) => {
  const [submissionText, setSubmissionText] = useState("");
  const [reflection, setReflection] = useState("");
  const [submissionImages, setSubmissionImages] = useState<string[]>([]);
  const [evidenceType, setEvidenceType] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { markChallengeComplete } = useChallengeProgress();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      // For now, we'll use data URLs. In production, you'd upload to Supabase Storage
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setSubmissionImages(prev => [...prev, result]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setSubmissionImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!submissionText.trim() || !reflection.trim() || !evidenceType) {
      return;
    }

    setIsSubmitting(true);
    
    const success = await markChallengeComplete(
      challenge.id,
      submissionText,
      submissionImages,
      reflection,
      evidenceType,
      challenge.category
    );

    if (success) {
      setSubmissionText("");
      setReflection("");
      setSubmissionImages([]);
      setEvidenceType("");
      onComplete();
      onOpenChange(false);
    }
    
    setIsSubmitting(false);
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
              <Label htmlFor="evidenceType">Evidence Type *</Label>
              <Select value={evidenceType} onValueChange={setEvidenceType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select how you'll document this challenge" />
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
                placeholder="Describe what you did, what happened, your results, etc..."
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                className="min-h-[100px]"
              />
            </div>

            <div>
              <Label htmlFor="images">Upload Evidence Files *</Label>
              <div className="text-sm text-muted-foreground mb-2">
                Upload multiple files as needed (3-5 images for photo journals, videos, documents, etc.)
              </div>
              <Input
                id="images"
                type="file"
                accept="image/*,video/*,.pdf,.doc,.docx"
                multiple
                onChange={handleFileUpload}
                className="cursor-pointer"
              />
              
              {submissionImages.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {submissionImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img 
                        src={image} 
                        alt={`Upload ${index + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute top-1 right-1 h-6 w-6 p-0"
                        onClick={() => removeImage(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-sm text-muted-foreground mt-1">
                Files uploaded: {submissionImages.length}
              </div>
            </div>

            <div>
              <Label htmlFor="reflection">Reflection *</Label>
              <Textarea
                id="reflection"
                placeholder="What worked? What didn't? What did you learn? How close did you get to your goal?"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!submissionText.trim() || !reflection.trim() || !evidenceType || submissionImages.length === 0 || isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Complete Challenge"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};