import { MyReviewsProvider } from '@/app/auth/MyReviews';
import { EpisodePagination } from '@/app/episodes/EpisodesPagination';
import { getRatedBy, RatedByLine } from '@/app/episodes/RatedBy';
import RatingButtons from '@/app/episodes/RatingButtons';
import { formatDate } from '@/lib/utils';
import { createClient } from '@/utils/supabase/ssr';
import { Twitter } from 'lucide-react';
import Link from 'next/link';

const PAGE_SIZE = 25;

async function getEpisodes(podcastId: number, page: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('episode_with_rating_data')
    .select(
      'id, slug, episode_name, date_published, duration, likes, dislikes, twitter_shares',
    )
    .eq('podcast_id', podcastId)
    .order('popularity_score', { ascending: false })
    .order('date_published', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (error) {
    console.error('Error fetching episodes:', error);
    return { episodes: [], ratedBy: {}, hasNextPage: false };
  }

  const ratedBy = await getRatedBy(data.map((e) => e.id!));
  return { episodes: data, ratedBy, hasNextPage: data.length === PAGE_SIZE };
}

/** The ids getEpisodes lists on this page, in the same ranking. */
export async function getPageEpisodeIds(podcastId: number, page: number) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('episode_with_rating_data')
    .select('id')
    .eq('podcast_id', podcastId)
    .order('popularity_score', { ascending: false })
    .order('date_published', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  return (data ?? []).map((e) => e.id!);
}

const formatDuration = (ms: number | null) => {
  if (!ms) return null;
  const minutes = Math.round(ms / 60000);
  return minutes >= 60
    ? `${Math.floor(minutes / 60)} h ${minutes % 60} min`
    : `${minutes} min`;
};

export default async function PodcastEpisodes({
  podcastId,
  page = 1,
}: {
  podcastId: number;
  page?: number;
}) {
  const { episodes, ratedBy, hasNextPage } = await getEpisodes(podcastId, page);

  if (!episodes.length) {
    return (
      <p className="mt-4 text-muted-foreground">
        No episodes of this show on Topcasts yet.
      </p>
    );
  }

  return (
    <MyReviewsProvider episodeIds={episodes.map((e) => e.id!)}>
      <ol className="mt-4 divide-y divide-slate-100 border-y border-slate-100 sm:-mx-3">
        {episodes.map((episode, i) => {
          const meta = [
            episode.date_published && formatDate(episode.date_published),
            formatDuration(episode.duration),
          ].filter(Boolean);
          return (
            <li
              key={episode.id}
              data-episode-row={episode.id}
              className="group relative grid grid-cols-[2rem_1fr] gap-x-3 gap-y-3 py-4 transition-colors duration-150 ease-out data-[active]:bg-slate-50 sm:grid-cols-[2.5rem_1fr_auto] sm:items-center sm:gap-x-5 sm:px-3"
            >
              <span className="pt-0.5 text-right text-lg font-semibold tabular-nums text-slate-500 sm:pt-0 sm:text-xl">
                {(page - 1) * PAGE_SIZE + i + 1}
              </span>
              <div className="min-w-0">
                <Link
                  href={`/episode/${episode.id}/${episode.slug ?? ''}`}
                  prefetch={false}
                  className="text-pretty font-semibold leading-snug decoration-slate-300 underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[17px]"
                >
                  {episode.episode_name}
                </Link>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                  {meta.join(' · ')}
                  {episode.twitter_shares! > 0 && (
                    <span
                      className="inline-flex items-center gap-1"
                      title={`Recommended in ${episode.twitter_shares} tweets`}
                    >
                      <Twitter className="h-3.5 w-3.5" aria-hidden />
                      {episode.twitter_shares}
                      <span className="sr-only">tweets</span>
                    </span>
                  )}
                </p>
              </div>
              <div className="relative z-10 col-start-2 flex items-center gap-3 sm:col-start-3">
                <RatedByLine ratedBy={ratedBy[episode.id!]} />
                <RatingButtons
                  episode={{
                    id: episode.id!,
                    likes: episode.likes ?? 0,
                    dislikes: episode.dislikes ?? 0,
                  }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-6">
        <EpisodePagination hasNextPage={hasNextPage} />
      </div>
    </MyReviewsProvider>
  );
}
