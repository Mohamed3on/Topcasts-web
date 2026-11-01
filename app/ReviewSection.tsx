'use client';
import { ReviewButtons } from '@/app/ReviewButtons';
import { ReviewTextEditor } from '@/app/ReviewTextEditor';
import { useMyReview } from '@/app/auth/MyReviews';
import { useUser } from '@/app/auth/UserContext';

export const ReviewSection = ({
  episodeId,
  likes,
  dislikes,
}: {
  episodeId: number;
  likes: number;
  dislikes: number;
}) => {
  const user = useUser();
  const { review } = useMyReview(episodeId);
  const reviewType = review?.review_type;

  return (
    <div className="flex flex-col items-center gap-4">
      <ReviewButtons
        reviewType={reviewType}
        episodeId={episodeId}
        likes={likes}
        dislikes={dislikes}
      />

      {reviewType && (
        <ReviewTextEditor
          episodeId={episodeId}
          reviewText={review?.text ?? undefined}
          avatarUrl={user?.avatar_url ?? undefined}
        />
      )}
    </div>
  );
};
