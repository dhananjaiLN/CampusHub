type LoadingSkeletonProps = {
  count?: number;
  type?: 'card' | 'row' | 'event';
};

export function LoadingSkeleton({ count = 3, type = 'card' }: LoadingSkeletonProps) {
  const items = Array.from({ length: count });

  if (type === 'row') {
    return (
      <div className="space-y-3">
        {items.map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 animate-pulse card-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-slate-200" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-32 rounded bg-slate-200" />
                <div className="h-2.5 w-20 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-8 w-20 rounded-xl bg-slate-200" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'event') {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((_, i) => (
          <div
            key={i}
            className="flex gap-4 rounded-3xl border border-slate-200 bg-white p-4 animate-pulse card-shadow"
          >
            <div className="h-16 w-16 rounded-2xl bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-slate-200" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {items.map((_, i) => (
        <div
          key={i}
          className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse card-shadow"
        >
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-slate-200" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="flex justify-between pt-2">
            <div className="h-7 w-24 rounded-xl bg-slate-200" />
            <div className="h-7 w-16 rounded-xl bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
