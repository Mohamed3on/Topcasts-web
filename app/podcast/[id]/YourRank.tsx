import {
  getMyPodcastSummary,
  getSessionProfile,
} from '@/utils/supabase/session';
import { BarChart } from 'lucide-react';
import Link from 'next/link';

/** Where this podcast ranks among the podcasts you've rated. */
export default async function YourRank({ podcastId }: { podcastId: number }) {
  const [summary, profile] = await Promise.all([
    getMyPodcastSummary(podcastId),
    getSessionProfile(),
  ]);
  if (!summary?.rank || !profile) return null;

  return (
    <Link
      href={`/user/${profile.username}/podcast/statistics`}
      prefetch={false}
      title={`Your #${summary.rank} podcast of the ${summary.total} you've rated`}
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold tabular-nums text-primary transition-colors duration-150 ease-out hover:bg-primary/15"
    >
      <BarChart className="h-3.5 w-3.5" aria-hidden />
      <span>
        Your #{summary.rank}{' '}
        <span className="font-normal">of {summary.total}</span>
      </span>
    </Link>
  );
}
