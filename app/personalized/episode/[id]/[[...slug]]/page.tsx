import { EpisodeRoute } from '@/app/(site)/episode/[id]/[[...slug]]/EpisodeRoute';

export { generateMetadata } from '@/app/(site)/episode/[id]/[[...slug]]/page';

// No loading.tsx here: without a Suspense boundary the whole page, review
// included, is in the first HTML response.
export default function PersonalizedEpisodePage({
  params,
}: {
  params: Promise<{ id: string; slug?: string[] }>;
}) {
  return <EpisodeRoute params={params} personalized />;
}
