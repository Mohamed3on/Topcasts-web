'use client';

import { cn, formatDate } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export type Verdict = 'liked' | 'skipped' | 'unrated';
type StripEpisode = {
  id: number;
  slug: string | null;
  name: string;
  date: string | null;
  verdict: Verdict;
};

// Height carries the verdict as well as hue, so it reads without colour.
const tick: Record<Verdict, string> = {
  liked: 'h-4 bg-green-600 sm:h-7',
  skipped: 'h-2.5 bg-red-500 sm:h-4',
  unrated: 'h-1 bg-slate-300 sm:h-1.5',
};
const word: Record<Verdict, string> = {
  liked: 'Liked',
  skipped: 'Skipped',
  unrated: 'Not rated yet',
};
const href = (e: StripEpisode) => `/episode/${e.id}/${e.slug ?? ''}`;

/**
 * One tick per episode, oldest first: the show's track record on Topcasts.
 * Pointing at a tick (hover, first tap, or arrow keys) names it below.
 */
export default function VerdictStrip({
  episodes,
}: {
  episodes: StripEpisode[];
}) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : episodes[activeIndex];
  const liked = episodes.filter((e) => e.verdict === 'liked').length;
  const skipped = episodes.filter((e) => e.verdict === 'skipped').length;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = episodes.length - 1;
    const current = activeIndex ?? last;
    const next = {
      ArrowLeft: Math.max(0, current - 1),
      ArrowRight: Math.min(last, current + 1),
      Home: 0,
      End: last,
    }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      setActiveIndex(next);
    } else if (e.key === 'Enter' && active) {
      router.push(href(active));
    } else if (e.key === 'Escape') {
      setActiveIndex(null);
    }
  };

  return (
    <div onMouseLeave={() => setActiveIndex(null)}>
      <div
        role="group"
        tabIndex={0}
        aria-label={`Verdicts on ${episodes.length} episodes, oldest first. Use the arrow keys to go through them.`}
        aria-describedby="verdict-caption"
        onKeyDown={onKeyDown}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible'))
            setActiveIndex((i) => i ?? episodes.length - 1);
        }}
        onBlur={(e) => {
          // Keep the caption while its link is being tapped.
          if (
            !document
              .getElementById('verdict-caption')
              ?.contains(e.relatedTarget)
          )
            setActiveIndex(null);
        }}
        className="-m-1 flex flex-wrap items-end gap-[3px] rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {episodes.map((e, i) => (
          <span
            key={e.id}
            aria-hidden
            onMouseEnter={() => setActiveIndex(i)}
            onClick={() =>
              // Mouse: hover already named it, so go. Touch: the first tap names it.
              activeIndex === i ? router.push(href(e)) : setActiveIndex(i)
            }
            className={cn(
              'w-2 cursor-pointer rounded-[2px] transition-opacity duration-150 ease-out',
              tick[e.verdict],
              active && activeIndex !== i && 'opacity-40',
            )}
          />
        ))}
      </div>
      <p
        id="verdict-caption"
        aria-live="polite"
        className="mt-3 min-h-6 truncate text-[15px]"
      >
        {active ? (
          <>
            <span
              className={cn(
                'font-semibold',
                active.verdict === 'liked' && 'text-green-700',
                active.verdict === 'skipped' && 'text-red-600',
                active.verdict === 'unrated' && 'text-muted-foreground',
              )}
            >
              {word[active.verdict]}
            </span>
            <span className="text-muted-foreground">
              {active.date && ` · ${formatDate(active.date)}`} ·{' '}
            </span>
            <Link
              href={href(active)}
              prefetch={false}
              tabIndex={-1}
              className="underline decoration-slate-300 underline-offset-4 hover:decoration-slate-500"
            >
              {active.name}
            </Link>
          </>
        ) : (
          <>
            <span className="font-semibold text-green-700">{liked} liked</span>
            <span className="text-muted-foreground"> · </span>
            <span className="font-semibold text-red-600">
              {skipped} skipped
            </span>
            <span className="text-muted-foreground">
              {' '}
              · {episodes.length} episodes on Topcasts
            </span>
          </>
        )}
      </p>
    </div>
  );
}
