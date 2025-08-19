-- Create storage policies for challenge-submissions bucket to allow file uploads

-- Allow authenticated users to upload files
CREATE POLICY "Allow authenticated users to upload challenge submissions" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'challenge-submissions' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to view their own uploaded files
CREATE POLICY "Allow users to view their own challenge submissions" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'challenge-submissions' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow public access to all challenge submissions (for portfolio viewing)
CREATE POLICY "Allow public access to challenge submissions" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'challenge-submissions');

-- Allow users to update their own files
CREATE POLICY "Allow users to update their own challenge submissions" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'challenge-submissions' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own files
CREATE POLICY "Allow users to delete their own challenge submissions" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'challenge-submissions' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);