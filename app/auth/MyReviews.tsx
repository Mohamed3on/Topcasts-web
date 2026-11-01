'use client';

import { ReviewType } from '@/app/api/types';
import { useUser } from '@/app/auth/UserContext';
import { supabase } from '@/utils/supabase/client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

type MyReview = { review_type: ReviewType; text: string | null } | null;

const MyReviewsContext = createContext<{
  reviews: Record<number, MyReview> | null;
  setReviewType: (episodeId: number, type: ReviewType | null) => void;
} | null>(null);

// The signed-in user's reviews for the episodes on a cached page, fetched in
// the browser so the page HTML stays the same for everyone.
export const MyReviewsProvider = ({
  episodeIds,
  children,
}: {
  episodeIds: number[];
  children: React.ReactNode;
}) => {
  const user = useUser();
  const [reviews, setReviews] = useState<Record<number, MyReview> | null>(null);
  const ids = episodeIds.join(',');

  useEffect(() => {
    setReviews(null);
    if (!user) return;
    let cancelled = false;
    const episodeIds = ids.split(',').map(Number);
    supabase
      .from('podcast_episode_review')
      .select('episode_id, review_type, text')
      .eq('user_id', user.id)
      .in('episode_id', episodeIds)
      .then(({ data }) => {
        if (cancelled || !data) return;
        const byEpisode: Record<number, MyReview> = {};
        for (const id of episodeIds) byEpisode[id] = null;
        for (const { episode_id, review_type, text } of data) {
          byEpisode[episode_id] = {
            review_type: review_type as ReviewType,
            text,
          };
        }
        setReviews(byEpisode);
      });
    return () => {
      cancelled = true;
    };
  }, [user, ids]);

  const setReviewType = useCallback(
    (episodeId: number, type: ReviewType | null) =>
      setReviews((prev) => ({
        ...prev,
        [episodeId]: type
          ? { review_type: type, text: prev?.[episodeId]?.text ?? null }
          : null,
      })),
    [],
  );

  return (
    <MyReviewsContext.Provider value={{ reviews, setReviewType }}>
      {children}
    </MyReviewsContext.Provider>
  );
};

// `review` is undefined outside a provider or while loading, null when the
// user hasn't reviewed the episode.
export const useMyReview = (episodeId: number) => {
  const context = useContext(MyReviewsContext);
  return {
    review: context?.reviews ? (context.reviews[episodeId] ?? null) : undefined,
    setReviewType: context?.setReviewType,
  };
};
