import { EpisodeRoute } from '@/app/(site)/episode/[id]/[[...slug]]/EpisodeRoute';
import { Metadata } from 'next';
import { getCachedEpisodeMetadata } from '@/utils/supabase/server-cache';

// ISR: rendered on first visit, then served from the cache for an hour
// (matches the episode data cache).
export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ id: string }>;
};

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

export default function Page({
  params,
}: {
  params: Promise<{ id: string; slug?: string[] }>;
}) {
  return <EpisodeRoute params={params} />;
}
