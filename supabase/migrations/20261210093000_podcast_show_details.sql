-- A show's own description, website and language, read from its RSS feed.
ALTER TABLE public.podcast
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS website text,
  ADD COLUMN IF NOT EXISTS language text;
