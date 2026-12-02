import {
  getMyPodcastSummary,
  getSessionProfile,
} from '@/utils/supabase/session';
import Link from 'next/link';

/** Your ratings of this podcast and its place among the podcasts you've rated. */
export default async function YouAndPodcast({
  podcastId,
}: {
  podcastId: number;
}) {
  const [summary, profile] = await Promise.all([
    getMyPodcastSummary(podcastId),
    getSessionProfile(),
  ]);
  if (!summary || !profile) return null;

  const { likes_count, dislikes_count, rank, total } = summary;
  if (likes_count + dislikes_count === 0) return null;

  return (
    <p className="mt-1 text-sm text-muted-foreground">
      {rank > 0 && (
        <>
          <Link
            href={`/user/${profile.username}/podcast/statistics`}
            prefetch={false}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Your #{rank} podcast
          </Link>{' '}
          of {total} ·{' '}
        </>
      )}
      You&apos;ve rated {likes_count + dislikes_count}:{' '}
      <span className="text-green-700">{likes_count} liked</span>,{' '}
      <span className="text-red-600">{dislikes_count} skipped</span>.
    </p>
  );
}
