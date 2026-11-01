import { Episode } from '@/app/Episode';
import { MyReviewsProvider } from '@/app/auth/MyReviews';
import { formatUrls } from '@/app/api/episode/utils';
import { EpisodeDetails } from '@/app/api/types';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getCachedEpisodeDetails,
  getCachedEpisodeMetadata,
} from '@/utils/supabase/server-cache';

// ISR: rendered on first visit, then served from the cache for an hour
// (matches the episode data cache).
export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ id: string }>;
};

async function getEpisodeDetails(episode_id: string): Promise<EpisodeDetails> {
  if (!episode_id) {
    return notFound();
  }

  const data = await getCachedEpisodeDetails(episode_id);

  if (!data) {
    return notFound();
  }

  return {
    ...data,
    urls: formatUrls(data.podcast_episode_url),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const data = await getCachedEpisodeMetadata(id);

  return {
    title: data?.episode_name,
    openGraph: {
      images: [data?.image_url || ''],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string; slug?: string[] }>;
}) {
  const { id, slug } = await params;
  // Only /episode/:id and /episode/:id/:slug exist; deeper paths are crawler
  // traps built from relative links in episode descriptions.
  if (slug && slug.length > 1) notFound();
  const response = await getEpisodeDetails(id);

  return (
    <MyReviewsProvider episodeIds={[response.id!]}>
      <Episode episodeDetails={response} />
    </MyReviewsProvider>
  );
}
