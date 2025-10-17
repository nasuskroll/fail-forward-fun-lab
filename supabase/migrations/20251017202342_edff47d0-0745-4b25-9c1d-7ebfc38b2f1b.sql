-- Fix storage bucket RLS policies for challenge submissions

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can upload their own challenge files" ON storage.objects;
DROP POLICY IF EXISTS "Public can view challenge submissions" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own challenge files" ON storage.objects;

-- Allow authenticated users to upload files to challenge-submissions bucket
CREATE POLICY "Users can upload their own challenge files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'challenge-submissions');

-- Allow public read access to challenge submissions
CREATE POLICY "Public can view challenge submissions"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'challenge-submissions');

-- Allow users to update their own files
CREATE POLICY "Users can update their own challenge files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'challenge-submissions')
WITH CHECK (bucket_id = 'challenge-submissions');