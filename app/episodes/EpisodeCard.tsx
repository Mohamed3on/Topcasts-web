import type { RatedBy } from '@/app/episodes/RatedBy';
import { RatedByLine } from '@/app/episodes/RatedByLine';
import RatingButtons from '@/app/episodes/RatingButtons';
import { Twitter } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export type EpisodeForCard = {
  id: number;
  slug: string | null;
  episode_name: string;
  image_url: string | null;
  description: string | null;
  review_type?: string;
  review_text?: string;
  podcast_name: string;
  twitter_shares: number;
  likes: number;
  dislikes: number;
};

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const EpisodeCard = ({
  episode,
  ratedBy,
}: {
  episode: EpisodeForCard;
  ratedBy?: RatedBy;
}) => {
  return (
    <article className="group relative flex flex-col rounded-xl border border-slate-200 bg-card p-4 transition-[border-color,box-shadow] duration-150 ease-out hover:border-slate-300 hover:shadow-[0_2px_8px_rgb(15_23_42/0.06)]">
      <div className="flex gap-4">
        {episode.image_url ? (
          <Image
            width={80}
            height={80}
            loading="lazy"
            alt=""
            className="h-20 w-20 shrink-0 rounded-lg object-cover"
            src={episode.image_url}
          />
        ) : (
          <div className="h-20 w-20 shrink-0 rounded-lg bg-muted" />
        )}
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">
            {episode.podcast_name}
          </p>
          <h3 className="mt-0.5 line-clamp-3 text-pretty font-semibold leading-snug">
            <Link
              href={`/episode/${episode.id}/${episode.slug ?? ''}`}
              className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {episode.episode_name}
            </Link>
          </h3>
        </div>
      </div>
      {episode.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {stripHtml(episode.description)}
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-4">
        <div className="relative z-10 shrink-0">
          <RatingButtons episode={episode} />
        </div>
        <RatedByLine ratedBy={ratedBy} />
        {episode.twitter_shares > 0 && (
          <span
            className="ml-auto inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground"
            title={`Recommended in ${episode.twitter_shares} tweets`}
          >
            <Twitter className="h-3.5 w-3.5" aria-hidden />
            {episode.twitter_shares}
            <span className="sr-only">tweets</span>
          </span>
        )}
      </div>
    </article>
  );
};
