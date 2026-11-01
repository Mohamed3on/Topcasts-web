import { Episode } from '@/app/Episode';
import { MyReviewsProvider } from '@/app/auth/MyReviews';
import { formatUrls } from '@/app/api/episode/utils';
import { EpisodeDetails } from '@/app/api/types';
import { notFound } from 'next/navigation';
import { getCachedEpisodeDetails } from '@/utils/supabase/server-cache';
import { getMyPodcastSummary, getMyReviews } from '@/utils/supabase/session';

async function getEpisodeDetails(episode_id: string): Promise<EpisodeDetails> {
  if (!episode_id) {
    return notFound();
  }

  const data = await getCachedEpisodeDetails(episode_id);

  if (!data) {
    return notFound();
  }

  return {
    ...data,
    urls: formatUrls(data.podcast_episode_url),
  };
}

/** The episode page; `personalized` renders the signed-in user's review and podcast summary on the server. */
export async function EpisodeRoute({
  params,
  personalized,
}: {
  params: Promise<{ id: string; slug?: string[] }>;
  personalized?: boolean;
}) {
  const { id, slug } = await params;
  // Only /episode/:id and /episode/:id/:slug exist; deeper paths are crawler
  // traps built from relative links in episode descriptions.
  if (slug && slug.length > 1) notFound();
  const response = await getEpisodeDetails(id);

  const [myReviews, podcastSummary] = personalized
    ? await Promise.all([
        getMyReviews([response.id!]),
        response.podcast_id ? getMyPodcastSummary(response.podcast_id) : null,
      ])
    : [undefined, undefined];

  return (
    <MyReviewsProvider episodeIds={[response.id!]} initialReviews={myReviews}>
      <Episode episodeDetails={response} podcastSummary={podcastSummary} />
    </MyReviewsProvider>
  );
}
