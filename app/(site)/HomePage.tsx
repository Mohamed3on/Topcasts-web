import AddEpisodeButton from '@/app/AddEpisodeButton';
import { EpisodeGridLanding } from '@/app/EpisodeGridLanding';
import { SkeletonEpisodeCard } from '@/app/episodes/SkeletonEpisodeCard';
import AppleIcon from '@/components/AppleIcon';
import { SpotifyIcon } from '@/components/SpotifyIcon';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';

/** The home page; `personalized` renders the signed-in user's ratings on the server. */
export function HomePage({ personalized }: { personalized?: boolean }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <section className="mx-auto flex max-w-2xl flex-col items-center pt-6 text-center sm:pt-12">
        <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Discover your next favourite{' '}
          <span className="text-primary">podcast episode</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Track, share, and find your favourite podcast episodes
        </p>
        <div className="mt-8 grid w-full max-w-xs gap-3 sm:flex sm:w-auto sm:max-w-none">
          <AddEpisodeButton variant="default" className="justify-center">
            <span>Save your favourite episode</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </AddEpisodeButton>
          <Button asChild variant="secondary">
            <Link
              href="/episodes"
              prefetch={false}
              className="justify-center gap-1"
            >
              Explore top episodes
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
          Works with links from
          <AppleIcon className="h-4 w-4" />
          <span className="sr-only">Apple Podcasts,</span>
          <SpotifyIcon className="h-4 w-4" />
          <span className="sr-only">Spotify and</span>
          <Image
            src="/castro.jpg"
            width={16}
            height={16}
            className="rounded"
            alt="Castro"
          />
        </p>
      </section>

      <section className="mt-16 sm:mt-20">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            Popular episodes
          </h2>
          <Link
            href="/episodes"
            prefetch={false}
            className="group inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Suspense
            fallback={[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonEpisodeCard key={i} />
            ))}
          >
            <EpisodeGridLanding personalized={personalized} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
