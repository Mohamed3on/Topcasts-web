// Ranking score for a user's podcasts: net likes weighted by like ratio.
// Higher score = higher rank. Shared by the statistics page and the episode
// page so both orderings stay identical.
type RankablePodcast = {
  review_difference: number;
  likes_count: number;
  dislikes_count: number;
};

const rankScore = (p: RankablePodcast) =>
  p.review_difference * (p.likes_count / (p.likes_count + p.dislikes_count));

export const byPodcastRank = (a: RankablePodcast, b: RankablePodcast) =>
  rankScore(b) - rankScore(a);

export type PodcastSummary = {
  likes_count: number;
  dislikes_count: number;
  rank: number;
  total: number;
};

/** Your likes/dislikes for a podcast and its place in your ranked podcasts. */
export const summarizePodcast = (
  reviews: { likes_count: number; dislikes_count: number }[] | null,
  ranking: { id: number }[] | null,
  podcastId: number,
): PodcastSummary | null => {
  const summary = reviews?.[0];
  if (!summary) return null;
  return {
    likes_count: summary.likes_count,
    dislikes_count: summary.dislikes_count,
    rank: (ranking?.findIndex((p) => p.id === podcastId) ?? -1) + 1,
    total: ranking?.length ?? 0,
  };
};
