-- Create storage bucket for challenge submissions
INSERT INTO storage.buckets (id, name, public) VALUES ('challenge-submissions', 'challenge-submissions', true);

-- Create storage policies for challenge submissions
CREATE POLICY "Users can upload their own submissions" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'challenge-submissions' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own submissions" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'challenge-submissions' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Submissions are publicly accessible for completed challenges" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'challenge-submissions');