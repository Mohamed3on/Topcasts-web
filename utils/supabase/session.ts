import type { MyReview } from '@/app/auth/MyReviews';
import type { ReviewType } from '@/app/api/types';
import { PodcastSummary, summarizePodcast } from '@/utils/podcastRanking';
import {
  getCachedPodcastRanking,
  getCachedProfile,
  getCachedUserPodcastReviews,
} from '@/utils/supabase/server-cache';
import { createClient } from '@/utils/supabase/ssr';
import { cache } from 'react';

// Server reads of the signed-in visitor, for pages that render per request
// (the personalized mirror and the dynamic routes). Reading cookies makes a
// page dynamic, so the cached (site) tree never calls these.

/** The signed-in user, checked once per request. */
export const getSessionUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
});

export const getSessionProfile = cache(async () => {
  const { user } = await getSessionUser();
  return user ? getCachedProfile(user.id) : null;
});

/** The user's reviews of these episodes, null where they have none. */
export const getMyReviews = async (episodeIds: number[]) => {
  const { supabase, user } = await getSessionUser();
  if (!user) return undefined;

  const { data } = await supabase
    .from('podcast_episode_review')
    .select('episode_id, review_type, text')
    .eq('user_id', user.id)
    .in('episode_id', episodeIds);

  const reviews: Record<number, MyReview> = {};
  for (const id of episodeIds) reviews[id] = null;
  for (const { episode_id, review_type, text } of data ?? []) {
    reviews[episode_id] = { review_type: review_type as ReviewType, text };
  }
  return reviews;
};

/** The user's likes/dislikes and rank for a podcast, as YourPodcastSummary shows them. */
export const getMyPodcastSummary = async (
  podcastId: number,
): Promise<PodcastSummary | null> => {
  const [{ user }, profile] = await Promise.all([
    getSessionUser(),
    getSessionProfile(),
  ]);
  if (!user || !profile) return null;

  const [reviews, ranking] = await Promise.all([
    getCachedUserPodcastReviews(user.id, podcastId),
    getCachedPodcastRanking(profile.username),
  ]);
  return summarizePodcast(reviews, ranking, podcastId);
};
