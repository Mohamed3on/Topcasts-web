import VerdictStrip, { Verdict } from '@/app/podcast/[id]/VerdictStrip';
import { getMyPodcastSummary } from '@/utils/supabase/session';
import { createClient } from '@/utils/supabase/ssr';

export default async function PodcastVerdicts({
  podcastId,
}: {
  podcastId: number;
}) {
  const supabase = await createClient();
  const [{ data }, summary] = await Promise.all([
    supabase
      .from('episode_with_rating_data')
      .select('id, slug, episode_name, date_published, likes, dislikes')
      .eq('podcast_id', podcastId)
      // Undated rows all come from the early ingest: oldest, not newest.
      .order('date_published', { ascending: true, nullsFirst: true }),
    getMyPodcastSummary(podcastId),
  ]);

  const episodes = (data ?? []).map((e) => ({
    id: e.id!,
    slug: e.slug,
    name: e.episode_name ?? '',
    date: e.date_published,
    verdict: (e.likes! > e.dislikes!
      ? 'liked'
      : e.dislikes! > e.likes!
        ? 'disliked'
        : 'unrated') as Verdict,
  }));
  if (!episodes.length) return null;

  // Usually you are the only rater, so your counts are the verdicts.
  const liked = episodes.filter((e) => e.verdict === 'liked').length;
  const disliked = episodes.filter((e) => e.verdict === 'disliked').length;
  const mine =
    summary &&
    summary.likes_count + summary.dislikes_count > 0 &&
    (summary.likes_count !== liked || summary.dislikes_count !== disliked)
      ? { liked: summary.likes_count, disliked: summary.dislikes_count }
      : undefined;

  return <VerdictStrip episodes={episodes} mine={mine} />;
}
