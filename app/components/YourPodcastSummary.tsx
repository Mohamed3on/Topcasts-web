'use client';
import { useMyReview } from '@/app/auth/MyReviews';
import { useUser } from '@/app/auth/UserContext';
import { AnimatedCount } from '@/app/components/AnimatedCount';
import { byPodcastRank } from '@/utils/podcastRanking';
import { supabase } from '@/utils/supabase/client';
import { BarChart, ThumbsDown, ThumbsUp } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Summary = {
  likes_count: number;
  dislikes_count: number;
  rank: number;
  total: number;
};

// Compact "your history with this podcast" summary, shown under the podcast
// name on the episode page. Reuses the same cached/revalidated data source as
// YouAndPodcast, fetched in the browser so the episode page stays cacheable.
// Refetches when you like/dislike this episode.
export default function YourPodcastSummary({
  podcastId,
  episodeId,
}: {
  podcastId: number;
  episodeId: number;
}) {
  const user = useUser();
  const { review } = useMyReview(episodeId);
  const reviewType = review?.review_type;
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    if (!user) return setSummary(null);
    let cancelled = false;
    Promise.all([
      supabase.rpc('get_user_podcast_reviews', {
        user_id_param: user.id,
        podcast_id_param: podcastId,
      }),
      // Where this podcast ranks among all the podcasts you've reviewed — same
      // ordering as your statistics page.
      supabase.rpc('get_podcast_reviews', { username_param: user.username }),
    ]).then(([{ data }, { data: podcasts }]) => {
      if (cancelled) return;
      const reviews = data?.[0];
      const ranking = podcasts ? [...podcasts].sort(byPodcastRank) : [];
      setSummary(
        reviews
          ? {
              likes_count: reviews.likes_count,
              dislikes_count: reviews.dislikes_count,
              rank: ranking.findIndex((p) => p.id === podcastId) + 1,
              total: ranking.length,
            }
          : null,
      );
    });
    return () => {
      cancelled = true;
    };
  }, [user, podcastId, reviewType]);

  if (!user || !summary) return null;

  const { likes_count, dislikes_count, rank } = summary;
  const total = likes_count + dislikes_count;
  if (total === 0) return null;

  const likePercentage = Math.round((likes_count / total) * 100);
  const username = user.username;

  return (
    <div className="flex animate-fade-in-up flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-sm md:justify-start">
      {rank > 0 && (
        <Link
          href={`/user/${username}/podcast/statistics`}
          title={`Your #${rank} podcast of the ${summary.total} you've reviewed`}
          className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-semibold tabular-nums text-primary transition-colors hover:bg-primary/20"
        >
          <BarChart className="h-3.5 w-3.5" />
          <span>
            #<AnimatedCount value={rank} />
          </span>
          <span className="font-normal text-primary/60">
            of {summary.total}
          </span>
        </Link>
      )}
      <span className="inline-flex items-center gap-1 font-medium tabular-nums text-green-500">
        <ThumbsUp className="h-3.5 w-3.5" />
        <AnimatedCount value={likes_count} />
      </span>
      <span className="inline-flex items-center gap-1 font-medium tabular-nums text-red-500">
        <ThumbsDown className="h-3.5 w-3.5" />
        <AnimatedCount value={dislikes_count} />
      </span>
      <span
        className="inline-flex items-center gap-1"
        title={`You've liked ${likePercentage}% of this podcast's episodes you've reviewed`}
      >
        <AnimatedCount
          value={likePercentage}
          suffix="%"
          className={`font-semibold tabular-nums transition-colors duration-300 ${
            likePercentage >= 50 ? 'text-green-600' : 'text-red-600'
          }`}
        />
        <span className="text-muted-foreground">liked</span>
      </span>
    </div>
  );
}
