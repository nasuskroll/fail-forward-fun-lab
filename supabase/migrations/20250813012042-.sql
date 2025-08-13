-- Add missing columns to portfolios table for better challenge integration
ALTER TABLE public.portfolios 
ADD COLUMN IF NOT EXISTS evidence_type text,
ADD COLUMN IF NOT EXISTS submission_images text[],
ADD COLUMN IF NOT EXISTS reflection text;