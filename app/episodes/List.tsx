import { EpisodeCard, EpisodeForCard } from '@/app/episodes/EpisodeCard';
import { EpisodePagination } from '@/app/episodes/EpisodesPagination';
import { getRatedBy } from '@/app/episodes/RatedBy';
import { Fragment } from 'react';

export default async function EpisodesList({
  episodes,
  hasNextPage,
}: {
  episodes: EpisodeForCard[];
  hasNextPage: boolean;
}) {
  const ratedBy = await getRatedBy(episodes.map((e) => e.id));
  return (
    <Fragment>
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {episodes.map((episode) => (
          <EpisodeCard
            key={episode.id}
            episode={episode as EpisodeForCard}
            ratedBy={ratedBy[episode.id]}
          ></EpisodeCard>
        ))}
      </div>
      <EpisodePagination hasNextPage={hasNextPage} />
    </Fragment>
  );
}
