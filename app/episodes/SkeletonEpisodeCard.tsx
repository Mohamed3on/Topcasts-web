import { Skeleton } from '@/components/ui/skeleton';

export const SkeletonEpisodeCard = () => {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200 p-4">
      <div className="flex gap-4">
        <Skeleton className="h-20 w-20 shrink-0 rounded-lg" />
        <div className="flex-1">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="mt-2 h-5 w-full" />
          <Skeleton className="mt-1.5 h-5 w-2/3" />
        </div>
      </div>
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-1.5 h-4 w-4/5" />
      <div className="mt-5 flex gap-1.5">
        <Skeleton className="h-8 w-14 rounded-full" />
        <Skeleton className="h-8 w-14 rounded-full" />
      </div>
    </div>
  );
};
