'use client';

import type { RatedBy } from '@/app/episodes/RatedBy';
import { useUser } from '@/app/auth/UserContext';
import Image from 'next/image';

/**
 * Who else rated the episode. Your own rating is the pressed button beside
 * it, so you are left out here.
 */
export function RatedByLine({ ratedBy }: { ratedBy?: RatedBy }) {
  const user = useUser();
  if (!ratedBy) return null;
  const others = (raters: RatedBy['liked']) =>
    raters.filter((r) => r.id !== user?.id);
  const liked = others(ratedBy.liked);
  const raters = liked.length ? liked : others(ratedBy.disliked);
  if (!raters.length) return null;
  const [first, ...rest] = raters;
  return (
    <span
      className={`flex min-w-0 items-center gap-2 text-sm ${liked.length ? 'text-green-700' : 'text-red-600'}`}
    >
      <span className="flex shrink-0 -space-x-1.5">
        {raters
          .slice(0, 3)
          .map((r) =>
            r.avatar_url ? (
              <Image
                key={r.id}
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
        {liked.length ? 'Liked' : 'Disliked'} by {first.name}
        {rest.length > 0 && ` +${rest.length}`}
      </span>
    </span>
  );
}
