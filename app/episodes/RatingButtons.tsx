'use client';
import { ReviewType } from '@/app/api/types';
import { useMyReview } from '@/app/auth/MyReviews';
import { useReview } from '@/app/hooks/useReview';
import { cn } from '@/lib/utils';
import { ThumbsDownIcon, ThumbsUp } from 'lucide-react';
import React from 'react';

interface RatingButtonsProps {
  episode: {
    review_type?: string;
    likes: number;
    dislikes: number;
    id: number;
  };
}

const base =
  'inline-flex h-8 w-9 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const RatingButtons: React.FC<RatingButtonsProps> = ({ episode }) => {
  const { review } = useMyReview(episode.id);
  const { toggleReview, reviewType } = useReview(
    episode.id,
    review === undefined
      ? (episode.review_type as ReviewType)
      : review?.review_type,
  );
  const liked = reviewType === 'like';
  const disliked = reviewType === 'dislike';
  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        aria-pressed={liked}
        aria-label={`Like (${episode.likes} ${episode.likes === 1 ? 'like' : 'likes'})`}
        title="Like"
        onClick={(e) => {
          e.preventDefault();
          toggleReview('like');
        }}
        className={cn(
          base,
          liked
            ? 'border-green-600 bg-green-50 text-green-700'
            : 'border-slate-200 text-slate-600 hover:border-green-600 hover:text-green-700',
        )}
      >
        <ThumbsUp className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-pressed={disliked}
        aria-label={`Dislike (${episode.dislikes} ${episode.dislikes === 1 ? 'dislike' : 'dislikes'})`}
        title="Dislike"
        onClick={(e) => {
          e.preventDefault();
          toggleReview('dislike');
        }}
        className={cn(
          base,
          disliked
            ? 'border-red-500 bg-red-50 text-red-600'
            : 'border-slate-200 text-slate-600 hover:border-red-500 hover:text-red-600',
        )}
      >
        <ThumbsDownIcon className="h-4 w-4" />
      </button>
    </div>
  );
};

export default RatingButtons;
