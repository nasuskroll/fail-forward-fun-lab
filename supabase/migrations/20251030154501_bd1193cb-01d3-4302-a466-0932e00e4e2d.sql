-- Add username column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN username text UNIQUE;

-- Create index for faster lookups
CREATE INDEX idx_profiles_username ON public.profiles(username);

-- Add constraint to ensure URL-safe usernames (lowercase alphanumeric and hyphens only)
ALTER TABLE public.profiles 
ADD CONSTRAINT username_format CHECK (username ~* '^[a-z0-9-]+$');

-- Update RLS policy to allow public access to profiles by username
CREATE POLICY "Public profiles are viewable by username" 
ON public.profiles 
FOR SELECT 
USING (username IS NOT NULL);

-- Update RLS policies for challenge_completions to allow public viewing via profile username
CREATE POLICY "Public portfolio items viewable via username" 
ON public.challenge_completions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = challenge_completions.user_id 
    AND profiles.username IS NOT NULL
  )
);

-- Update RLS policies for lesson_completions to allow public viewing via profile username
CREATE POLICY "Public lesson completions viewable via username" 
ON public.lesson_completions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = lesson_completions.user_id 
    AND profiles.username IS NOT NULL
  )
);

-- Update RLS policies for lesson_reflections to allow public viewing via profile username
CREATE POLICY "Public reflections viewable via username" 
ON public.lesson_reflections 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = lesson_reflections.user_id 
    AND profiles.username IS NOT NULL
  )
);