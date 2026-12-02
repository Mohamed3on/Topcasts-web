import { MyReviewsProvider } from '@/app/auth/MyReviews';
import { EpisodeCard, EpisodeForCard } from '@/app/episodes/EpisodeCard';
import { getRatedBy } from '@/app/episodes/RatedBy';
import { getCachedPopularEpisodes } from '@/utils/supabase/server-cache';
import { getMyReviews } from '@/utils/supabase/session';
import { Fragment } from 'react';

export const EpisodeGridLanding = async ({
  personalized,
}: {
  personalized?: boolean;
}) => {
  const episodes = await getCachedPopularEpisodes();
  const episodeIds = episodes?.map(({ id }) => id!) ?? [];
  const [myReviews, ratedBy] = await Promise.all([
    personalized ? getMyReviews(episodeIds) : undefined,
    getRatedBy(episodeIds),
  ]);

  return (
    <Fragment>
      <MyReviewsProvider episodeIds={episodeIds} initialReviews={myReviews}>
        {episodes?.map((episode) => (
          <EpisodeCard
            episode={episode as EpisodeForCard}
            ratedBy={ratedBy[episode.id!]}
            key={episode.id}
          ></EpisodeCard>
        ))}
      </MyReviewsProvider>
    </Fragment>
  );
};
