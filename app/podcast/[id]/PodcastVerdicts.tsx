import VerdictStrip, { Verdict } from '@/app/podcast/[id]/VerdictStrip';
import { getPageEpisodeIds } from '@/app/podcast/[id]/PodcastEpisodes';
import { createClient } from '@/utils/supabase/ssr';

export default async function PodcastVerdicts({
  podcastId,
  page,
}: {
  podcastId: number;
  page: number;
}) {
  const supabase = await createClient();
  const [{ data }, onPage] = await Promise.all([
    supabase
      .from('episode_with_rating_data')
      .select('id, slug, episode_name, date_published, likes, dislikes')
      .eq('podcast_id', podcastId)
      .order('date_published', { ascending: true }),
    getPageEpisodeIds(podcastId, page),
  ]);

  const episodes = (data ?? []).map((e) => ({
    id: e.id!,
    slug: e.slug,
    name: e.episode_name ?? '',
    date: e.date_published,
    verdict: (e.likes! > e.dislikes!
      ? 'liked'
      : e.dislikes! > e.likes!
        ? 'skipped'
        : 'unrated') as Verdict,
  }));

  if (!episodes.length) return null;
  return <VerdictStrip episodes={episodes} onPage={onPage} />;
}
