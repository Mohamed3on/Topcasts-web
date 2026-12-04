import { after } from 'next/server';

import { revalidateReviewTags, saveReview } from '@/app/api/episode/process';
import { ReviewType } from '@/app/api/types';

/**
 * Save a review after the response is sent. Uses next/server's `after()` so the
 * Next.js request context (needed by revalidateTag) is preserved.
 */
export function saveReviewInBackground(
  episodeId: number,
  userId: string,
  rating: ReviewType,
  reviewText?: string,
) {
  after(async () => {
    await saveReview(episodeId, userId, rating, reviewText);
    revalidateReviewTags(episodeId);
  });
}
