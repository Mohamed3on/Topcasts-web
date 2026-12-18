-- A show's RSS feed identifies it too (unique, and upsert_podcast matches on it): a show read through Player FM brings only that.
ALTER TABLE public.podcast DROP CONSTRAINT check_podcast_identifier;
ALTER TABLE public.podcast ADD CONSTRAINT check_podcast_identifier
  CHECK (itunes_id IS NOT NULL OR spotify_id IS NOT NULL OR castro_id IS NOT NULL OR rss_feed IS NOT NULL);
