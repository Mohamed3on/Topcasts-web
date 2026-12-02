import { createServerClient } from '@/utils/supabase/server-cache';

type Rater = { id: string; name: string; avatar_url: string | null };
export type RatedBy = { liked: Rater[]; disliked: Rater[] };

/**
 * Who rated each episode. A handful of people rate on Topcasts, so names say
 * more than counts.
 */
export async function getRatedBy(
  episodeIds: number[],
): Promise<Record<number, RatedBy>> {
  if (!episodeIds.length) return {};
  const supabase = createServerClient();
  const { data: reviews } = await supabase
    .from('podcast_episode_review')
    .select('episode_id, user_id, review_type')
    .in('episode_id', episodeIds);
  const userIds = [...new Set((reviews ?? []).map((r) => r.user_id))];
  if (!userIds.length) return {};
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, name, avatar_url')
    .in('id', userIds);
  const byId = new Map((profiles ?? []).map((p) => [p.id, p]));

  const ratedBy: Record<number, RatedBy> = {};
  for (const r of reviews ?? []) {
    const p = byId.get(r.user_id);
    if (!p?.name) continue;
    const entry = (ratedBy[r.episode_id] ??= { liked: [], disliked: [] });
    (r.review_type === 'like' ? entry.liked : entry.disliked).push({
      id: p.id,
      name: p.name.split(' ')[0],
      avatar_url: p.avatar_url,
    });
  }
  return ratedBy;
}
