'use client';
import { ReviewType } from '@/app/api/types';
import { Button } from '@/components/ui/button';
import { ThumbsDownIcon, ThumbsUp } from 'lucide-react';
import { useRef } from 'react';
import { useReview } from './hooks/useReview';

const reviewOptions = [
  { type: 'like', Icon: ThumbsUp, color: 'text-green-500' },
  { type: 'dislike', Icon: ThumbsDownIcon, color: 'text-red-500' },
] as const;

export const ReviewButtons = ({
  episodeId,
  reviewType,
  likes,
  dislikes,
}: {
  episodeId: number;
  reviewType?: ReviewType;
  likes: number;
  dislikes: number;
}) => {
  const { toggleReview, reviewType: shownType } = useReview(
    episodeId,
    reviewType,
  );
  // The counts include the saved vote; move it to the one being saved.
  const count = (type: ReviewType) =>
    (type === 'like' ? likes : dislikes) +
    Number(shownType === type) -
    Number(reviewType === type);
  const iconRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const handleClick = async (type: ReviewType) => {
    const el = iconRefs.current[type];
    if (el) {
      el.classList.remove('animate-pop');
      void el.offsetWidth;
      el.classList.add('animate-pop');
    }
    toggleReview(type);
  };

  return (
    <div className="flex gap-3">
      {reviewOptions.map(({ type, Icon, color }) => (
        <Button
          key={type}
          aria-label={type}
          variant="secondary"
          className={`flex items-center gap-2 transition-colors hover:bg-slate-200 active:bg-slate-300 ${
            shownType === type ? color : ''
          }`}
          onClick={() => handleClick(type)}
        >
          <span ref={(el) => { iconRefs.current[type] = el; }}>
            <Icon size={22} />
          </span>
          <span className="text-sm tabular-nums">{count(type)}</span>
        </Button>
      ))}
    </div>
  );
};
