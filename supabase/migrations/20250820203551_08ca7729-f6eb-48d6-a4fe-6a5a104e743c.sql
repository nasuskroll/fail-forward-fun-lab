-- Create comments table for peer discussions
CREATE TABLE public.challenge_comments (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    challenge_completion_id UUID NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.challenge_comments ENABLE ROW LEVEL SECURITY;

-- Create policies for comments
CREATE POLICY "Users can view comments on completed challenges" 
ON public.challenge_comments 
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.challenge_completions cc
        WHERE cc.id = challenge_completion_id 
        AND (cc.user_id = auth.uid() OR user_has_completed_challenge(cc.challenge_id))
    )
);

CREATE POLICY "Users can create comments on completed challenges" 
ON public.challenge_comments 
FOR INSERT 
WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
        SELECT 1 FROM public.challenge_completions cc
        WHERE cc.id = challenge_completion_id 
        AND user_has_completed_challenge(cc.challenge_id)
    )
);

CREATE POLICY "Users can update their own comments" 
ON public.challenge_comments 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments" 
ON public.challenge_comments 
FOR DELETE 
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_challenge_comments_updated_at
BEFORE UPDATE ON public.challenge_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();