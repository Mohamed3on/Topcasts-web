'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { ReviewType } from '@/app/api/types';
import { shareEpisode } from './actions';

/** Saves a new episode and the vote in one action, then opens the episode. */
export function SaveAndRedirect({ url, rating }: { url: string; rating: ReviewType }) {
  const router = useRouter();
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    shareEpisode(url, rating)
      .then((data) => {
        if ('error' in data) return setFailed(true);
        router.replace(data.slug ? `/episode/${data.id}/${data.slug}` : `/episode/${data.id}`);
      })
      .catch(() => setFailed(true));
  }, [url, rating, router]);

  if (failed) {
    return (
      <p className="mt-3 text-sm text-muted-foreground">
        Couldn&apos;t save this episode.{' '}
        <a href={url} className="underline">
          Open original link
        </a>
      </p>
    );
  }

  return (
    <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="h-3 w-3 animate-spin" />
      Loading episode...
    </div>
  );
}
