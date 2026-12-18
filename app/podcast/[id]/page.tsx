import PodcastEpisodes from '@/app/podcast/[id]/PodcastEpisodes';
import PodcastVerdicts from '@/app/podcast/[id]/PodcastVerdicts';
import YourRank from '@/app/podcast/[id]/YourRank';
import AppleIcon from '@/components/AppleIcon';
import { SpotifyIcon } from '@/components/SpotifyIcon';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getCachedPodcastDetails,
  getCachedPodcastMetadata,
} from '@/utils/supabase/server-cache';
import { createClient } from '@/utils/supabase/ssr';
import { Play } from 'lucide-react';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await getCachedPodcastMetadata(id);

  return {
    title: data?.artist_name
      ? `${data.name} by ${data.artist_name}`
      : data?.name,
    openGraph: {
      images: [data?.image_url || ''],
    },
  };
}

export default async function PodcastPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const { page } = (await searchParams) || {};

  const podcast = await getCachedPodcastDetails(id);

  if (!podcast) {
    return <div>Podcast not found</div>;
  }

  // Still need SSR client for auth
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const players = [
    podcast.itunes_id && {
      name: 'Apple Podcasts',
      url: `https://podcasts.apple.com/podcast/id${podcast.itunes_id}`,
      icon: <AppleIcon className="h-5 w-5" />,
    },
    podcast.spotify_id && {
      name: 'Spotify',
      url: `https://open.spotify.com/show/${podcast.spotify_id}`,
      icon: <SpotifyIcon className="h-5 w-5" />,
    },
    podcast.castro_id && {
      name: 'Castro',
      // Numeric: a show from a castro.fm/series link (Castro's newer ids).
      url: /^\d+$/.test(podcast.castro_id)
        ? `https://castro.fm/series/${podcast.castro_id}`
        : `https://castro.fm/podcast/${podcast.castro_id}`,
      icon: (
        <Image
          src="/castro.jpg"
          width={20}
          height={20}
          className="rounded"
          alt=""
        />
      ),
    },
  ].filter((p) => !!p);
  const genres = (podcast.genres ?? []).filter((g) => g !== 'Podcasts');
  const website = podcast.website
    ? URL.parse(podcast.website)?.hostname.replace(/^www\./, '')
    : undefined;
  const pageNumber = Number(page) || 1;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <header className="flex items-start gap-4 sm:items-end sm:gap-8">
        {podcast.image_url ? (
          <Image
            width={176}
            height={176}
            src={podcast.image_url}
            alt=""
            priority
            className="h-24 w-24 shrink-0 rounded-xl object-cover shadow-[0_1px_3px_rgb(15_23_42/0.12)] sm:h-44 sm:w-44"
          />
        ) : (
          <div className="h-24 w-24 shrink-0 rounded-xl bg-muted sm:h-44 sm:w-44" />
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-balance text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
            {podcast.name}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:mt-2">
            {podcast.artist_name && (
              <p className="text-muted-foreground sm:text-lg">
                {podcast.artist_name}
              </p>
            )}
            {website && (
              <a
                href={podcast.website!}
                target="_blank"
                rel="noopener noreferrer"
                className="relative rounded-sm text-sm after:absolute after:-inset-x-1 after:-inset-y-3 text-muted-foreground underline decoration-slate-300 underline-offset-4 hover:text-foreground hover:decoration-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {website}
              </a>
            )}
            {user && (
              <Suspense>
                <YourRank podcastId={podcast.id} />
              </Suspense>
            )}
          </div>
          <div className="mt-4 hidden flex-wrap items-center gap-2 sm:flex">
            <Genres genres={genres} />
            <Players players={players} className="ml-auto" />
          </div>
        </div>
      </header>
      <div className="mt-4 flex flex-wrap gap-2 sm:hidden">
        <Genres genres={genres} />
        <Players players={players} className="w-full" />
      </div>

      {podcast.description && (
        <p className="mt-6 max-w-prose text-pretty text-muted-foreground">
          {podcast.description}
        </p>
      )}

      <section aria-label="Ratings" className="mt-8">
        <Suspense fallback={<Skeleton className="h-16 w-full" />}>
          <PodcastVerdicts podcastId={podcast.id} />
        </Suspense>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">Top episodes</h2>
        <Suspense
          key={pageNumber}
          fallback={<Skeleton className="mt-4 h-96 w-full" />}
        >
          <PodcastEpisodes podcastId={podcast.id} page={pageNumber} />
        </Suspense>
      </section>
    </div>
  );
}

function Genres({ genres }: { genres: string[] }) {
  return genres.map((genre) => (
    <Link
      key={genre}
      href={`/genre/${encodeURIComponent(genre)}`}
      className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {genre}
    </Link>
  ));
}

function Players({
  players,
  className,
}: {
  players: { name: string; url: string; icon: React.ReactNode }[];
  className?: string;
}) {
  if (!players.length) return null;
  const [primary, ...rest] = players;
  return (
    <div className={`flex flex-wrap gap-2 ${className ?? ''}`}>
      <Button asChild className="gap-2">
        <a href={primary.url} target="_blank" rel="noopener noreferrer">
          <Play className="h-4 w-4 fill-current" aria-hidden />
          Listen on {primary.name}
        </a>
      </Button>
      {rest.map((p) => (
        <Button asChild variant="outline" className="gap-2" key={p.name}>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Listen on ${p.name}`}
          >
            {p.icon}
            {p.name}
          </a>
        </Button>
      ))}
    </div>
  );
}
