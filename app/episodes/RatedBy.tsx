import { createServerClient } from '@/utils/supabase/server-cache';
import Image from 'next/image';

type Rater = { name: string; avatar_url: string | null };
export type RatedBy = { liked: Rater[]; skipped: Rater[] };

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
    const entry = (ratedBy[r.episode_id] ??= { liked: [], skipped: [] });
    (r.review_type === 'like' ? entry.liked : entry.skipped).push({
      name: p.name.split(' ')[0],
      avatar_url: p.avatar_url,
    });
  }
  return ratedBy;
}

export function RatedByLine({ ratedBy }: { ratedBy?: RatedBy }) {
  if (!ratedBy) return null;
  const liked = ratedBy.liked.length > 0;
  const raters = liked ? ratedBy.liked : ratedBy.skipped;
  if (!raters.length) return null;
  const [first, ...others] = raters;
  return (
    <span
      className={`flex min-w-0 items-center gap-2 text-sm ${liked ? 'text-green-700' : 'text-red-600'}`}
    >
      <span className="flex shrink-0 -space-x-1.5">
        {raters
          .slice(0, 3)
          .map((r) =>
            r.avatar_url ? (
              <Image
                key={r.name}
                src={r.avatar_url}
                alt=""
                width={22}
                height={22}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-[22px] w-[22px] rounded-full ring-2 ring-white"
              />
            ) : null,
          )}
      </span>
      <span className="whitespace-nowrap">
        {liked ? 'Liked' : 'Skipped'} by {first.name}
        {others.length > 0 && ` +${others.length}`}
      </span>
    </span>
  );
}
