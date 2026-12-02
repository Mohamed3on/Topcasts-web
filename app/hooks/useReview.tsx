'use client';
import { ReviewType } from '@/app/api/types';
import { useMyReview } from '@/app/auth/MyReviews';
import { useUser } from '@/app/auth/UserContext';
import { toggleReview as toggleReviewAction } from '@/app/episodes/actions';
import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';
import { toast } from 'sonner';

// The vote shows the moment it's cast; the page then re-renders with it saved,
// along with the new counts and rank. A failed save falls back to the last
// saved vote. Next sends actions one at a time, so quick clicks each toggle the
// vote shown before them.
export const useReview = (episodeId: number, reviewType?: ReviewType) => {
  const router = useRouter();
  const user = useUser();
  const { setReviewType } = useMyReview(episodeId);
  const [shownType, setShownType] = useOptimistic(reviewType);

  const toggleReview = (type: ReviewType) => {
    if (!user?.id) {
      router.push(`/login?next=${window.location.pathname}`);
      return;
    }

    const next = shownType === type ? undefined : type;
    startTransition(async () => {
      setShownType(next);
      const result = await toggleReviewAction(episodeId, type, shownType).catch(
        () => ({ error: 'Network error' }),
      );
      if ('error' in result) {
        toast('Error updating your rating, please try again later', {
          className: 'bg-red-500 text-white',
        });
        return;
      }
      startTransition(() => setReviewType?.(episodeId, next ?? null));
    });
  };

  return { toggleReview, reviewType: shownType };
};
