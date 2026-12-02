import { getCachedUserPodcastReviews } from '@/utils/supabase/server-cache';

interface YouAndPodcastProps {
  userId: string;
  podcastId: number;
}

export default async function YouAndPodcast({
  userId,
  podcastId,
}: YouAndPodcastProps) {
  const data = await getCachedUserPodcastReviews(userId, podcastId);

  if (!data || data.length === 0) {
    return null;
  }

  const { likes_count, dislikes_count } = data[0];
  if (likes_count + dislikes_count === 0) return null;

  return (
    <p className="mt-1 text-sm text-muted-foreground">
      You&apos;ve rated {likes_count + dislikes_count}:{' '}
      <span className="text-green-700">{likes_count} liked</span>,{' '}
      <span className="text-red-600">{dislikes_count} skipped</span>.
    </p>
  );
}
