import { Button } from '@/components/Button';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { ClubCard } from './ClubCard';
import { useClubs } from './use-clubs';

type ClubGridProps = {
  title?: string;
  description?: string;
  className?: string;
};

function ClubGridSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/70 shadow-2xl shadow-slate-950/30"
        >
          <div className="h-36 animate-pulse bg-slate-900" />
          <div className="space-y-4 p-6">
            <div className="h-4 w-24 animate-pulse rounded-full bg-slate-800" />
            <div className="h-6 w-2/3 animate-pulse rounded-full bg-slate-800" />
            <div className="space-y-2">
              <div className="h-3 w-full animate-pulse rounded-full bg-slate-800" />
              <div className="h-3 w-5/6 animate-pulse rounded-full bg-slate-800" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-20 animate-pulse rounded-2xl bg-slate-900" />
              <div className="h-20 animate-pulse rounded-2xl bg-slate-900" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ClubGrid({
  title = 'Clubs',
  description = 'Browse the clubs available across CampusHub.',
  className = '',
}: ClubGridProps) {
  const clubsQuery = useClubs();

  if (clubsQuery.isLoading) {
    return (
      <section className={`space-y-6 ${className}`.trim()} aria-busy="true" aria-live="polite">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-50">{title}</h2>
          <p className="max-w-2xl text-sm text-slate-400">{description}</p>
        </div>
        <ClubGridSkeleton />
      </section>
    );
  }

  if (clubsQuery.isError) {
    const message = getFriendlyErrorMessage(clubsQuery.error);

    return (
      <section
        className={`rounded-[28px] border border-slate-800 bg-slate-950/70 p-8 shadow-2xl shadow-slate-950/30 ${className}`.trim()}
      >
        <div className="max-w-2xl space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-rose-400">Error</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-50">
            Could not load clubs
          </h2>
          <p className="text-sm leading-6 text-slate-400">{message}</p>
          <Button type="button" variant="secondary" onClick={() => clubsQuery.refetch()}>
            Try again
          </Button>
        </div>
      </section>
    );
  }

  if (!clubsQuery.clubs.length) {
    return (
      <section
        className={`rounded-[28px] border border-dashed border-slate-700 bg-slate-950/50 p-10 text-center shadow-2xl shadow-slate-950/20 ${className}`.trim()}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-400">Clubs</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-50">No clubs yet</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-400">
          Once clubs are created, they will appear here with their owners, categories, and member
          counts.
        </p>
      </section>
    );
  }

  return (
    <section className={`space-y-6 ${className}`.trim()}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-50">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">{description}</p>
        </div>
        <p className="text-sm font-medium text-slate-500">{clubsQuery.clubs.length} clubs</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {clubsQuery.clubs.map((club) => (
          <ClubCard key={club.id} club={club} />
        ))}
      </div>
    </section>
  );
}
