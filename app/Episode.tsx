import { PlayerIcon } from '@/app/PlayerIcon';
import { ReviewSection } from '@/app/ReviewSection';
import YourPodcastSummary from '@/app/components/YourPodcastSummary';
import { EpisodeDescription } from '@/app/episodes/EpisodeDescription';
import AppleIcon from '@/components/AppleIcon';
import { SpotifyIcon } from '@/components/SpotifyIcon';
import { Twitter } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PodcastSummary } from '@/utils/podcastRanking';
import { EpisodeDetails } from './api/types';

const formatDuration = (duration: number) => {
  const totalSeconds = duration / 1000;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  let formatted_duration = '';
  if (hours > 0) {
    formatted_duration = `${hours} hours ${minutes} minutes`;
  } else if (minutes > 0) {
    formatted_duration = `${minutes} minutes`;
  } else {
    formatted_duration = `${seconds} seconds`;
  }
  return formatted_duration;
};

const Duration = ({ episodeDetails }: { episodeDetails: EpisodeDetails }) => {
  return (
    <span>
      {episodeDetails.duration
        ? formatDuration(episodeDetails.duration)
        : episodeDetails.formatted_duration
          ? episodeDetails.formatted_duration
          : null}
    </span>
  );
};

export const Episode = ({
  episodeDetails,
  podcastSummary,
}: {
  episodeDetails: EpisodeDetails;
  podcastSummary?: PodcastSummary | null;
}) => {
  return (
    <main className="flex flex-col items-center p-4 md:p-12">
      <div className="mx-auto grid w-full max-w-5xl gap-8 md:grid-cols-[auto,1fr] md:gap-12">
        <div className="flex flex-col items-center gap-6">
          {episodeDetails.image_url && (
            <Image
              width={300}
              height={300}
              className="h-64 w-64 rounded-xl object-cover shadow-lg"
              src={episodeDetails.image_url}
              alt={episodeDetails.episode_name!}
            />
          )}
          <ReviewSection
            episodeId={episodeDetails.id!}
            likes={episodeDetails.likes || 0}
            dislikes={episodeDetails.dislikes || 0}
          />
          {!!episodeDetails.social_share?.length && (
            <div className="flex w-64 flex-col items-center gap-2 text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Twitter className="h-4 w-4" />
                Recommended by
              </span>
              <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1">
                {episodeDetails.social_share.map(
                  ({ twitter_screen_name, tweet_id }) => (
                    <li key={tweet_id ?? twitter_screen_name}>
                      <a
                        href={`https://x.com/${twitter_screen_name}${tweet_id ? `/status/${tweet_id}` : ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary/80 underline transition-colors hover:text-primary/60 hover:no-underline"
                      >
                        @{twitter_screen_name}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col items-center gap-3 md:items-start">
          <h1 className="text-center text-2xl font-semibold md:text-left">
            {episodeDetails.episode_name}
          </h1>
          <Link
            prefetch={true}
            href={`/podcast/${episodeDetails.podcast_id}`}
            className="text-lg text-primary/80 underline transition-all hover:text-primary/60 hover:no-underline active:text-primary/40"
          >
            {episodeDetails.podcast_name}
          </Link>
          {episodeDetails.podcast_id && (
            <YourPodcastSummary
              podcastId={episodeDetails.podcast_id}
              episodeId={episodeDetails.id!}
              initialSummary={podcastSummary}
            />
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {episodeDetails.date_published && (
              <span>
                {new Date(episodeDetails.date_published).toLocaleDateString(
                  'en-gb',
                  {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  },
                )}
              </span>
            )}
            {episodeDetails.date_published &&
              (episodeDetails.duration || episodeDetails.formatted_duration) && (
                <span className="text-muted-foreground/40">&middot;</span>
              )}
            <Duration episodeDetails={episodeDetails} />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <span className="text-sm font-medium text-muted-foreground">Listen on</span>
            {episodeDetails.podcast_itunes_id && (
              <PlayerIcon
                url={
                  episodeDetails.urls?.apple ||
                  `https://podcasts.apple.com/us/podcast/id${episodeDetails.podcast_itunes_id}`
                }
              >
                <AppleIcon></AppleIcon>
              </PlayerIcon>
            )}
            {episodeDetails.podcast_spotify_id && (
              <PlayerIcon
                url={
                  episodeDetails.urls?.spotify ||
                  `https://open.spotify.com/show/${episodeDetails.podcast_spotify_id}`
                }
              >
                <SpotifyIcon />
              </PlayerIcon>
            )}
            {episodeDetails.urls?.castro && (
              <PlayerIcon url={episodeDetails.urls.castro}>
                <Image
                  src="/castro.jpg"
                  width={32}
                  height={32}
                  className="rounded"
                  alt="Castro"
                ></Image>
              </PlayerIcon>
            )}
          </div>

          {episodeDetails.description && (
            <div className="prose w-full min-w-0 pt-2">
              <EpisodeDescription description={episodeDetails.description} />
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
