import VerdictStrip, { Verdict } from '@/app/podcast/[id]/VerdictStrip';
import { createClient } from '@/utils/supabase/ssr';

export default async function PodcastVerdicts({
  podcastId,
}: {
  podcastId: number;
}) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('episode_with_rating_data')
    .select('id, slug, episode_name, date_published, likes, dislikes')
    .eq('podcast_id', podcastId)
    .order('date_published', { ascending: true });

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
  return <VerdictStrip episodes={episodes} />;
}
