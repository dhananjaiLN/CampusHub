import { useState } from 'react';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconSearch } from '@/components/Icons';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { useAuth } from '@/features/auth/use-auth';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { ClubCard } from './ClubCard';
import type { PublicClub } from './types';
import { useClubs } from './use-clubs';

type ClubGridProps = {
  title?: string;
  description?: string;
  filterMode?: 'all' | 'mine';
  className?: string;
};

const CATEGORIES = [
  'ALL',
  'TECHNOLOGY',
  'SPORTS',
  'CULTURAL',
  'MUSIC',
  'LITERATURE',
  'ROBOTICS',
  'PHOTOGRAPHY',
  'ENTREPRENEURSHIP',
  'OTHER',
] as const;

const categoryPillConfig: Record<
  (typeof CATEGORIES)[number],
  { activeClass: string; inactiveClass: string }
> = {
  ALL: {
    activeClass: 'bg-[#161326] text-white shadow-md',
    inactiveClass: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200',
  },
  TECHNOLOGY: {
    activeClass: 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30',
    inactiveClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
  },
  SPORTS: {
    activeClass: 'bg-orange-600 text-white shadow-md shadow-orange-600/30',
    inactiveClass: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
  },
  CULTURAL: {
    activeClass: 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30',
    inactiveClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
  },
  MUSIC: {
    activeClass: 'bg-pink-600 text-white shadow-md shadow-pink-600/30',
    inactiveClass: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100',
  },
  LITERATURE: {
    activeClass: 'bg-sky-600 text-white shadow-md shadow-sky-600/30',
    inactiveClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
  },
  ROBOTICS: {
    activeClass: 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30',
    inactiveClass: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100',
  },
  PHOTOGRAPHY: {
    activeClass: 'bg-amber-600 text-white shadow-md shadow-amber-600/30',
    inactiveClass: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
  },
  ENTREPRENEURSHIP: {
    activeClass: 'bg-rose-600 text-white shadow-md shadow-rose-600/30',
    inactiveClass: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
  },
  OTHER: {
    activeClass: 'bg-slate-700 text-white shadow-md',
    inactiveClass: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200',
  },
};

export function ClubGrid({
  title = 'Explore Campus Organizations',
  description = 'Discover student communities, attend events, and connect across campus.',
  filterMode = 'all',
  className = '',
}: ClubGridProps) {
  const auth = useAuth();
  const clubsQuery = useClubs();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (clubsQuery.isLoading) {
    return (
      <section className={`space-y-6 ${className}`.trim()} aria-busy="true" aria-live="polite">
        <div className="flex flex-col gap-2">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#161326]">{title}</h2>
          <p className="max-w-2xl text-xs text-slate-500">{description}</p>
        </div>
        <LoadingSkeleton count={6} type="card" />
      </section>
    );
  }

  if (clubsQuery.isError) {
    const message = getFriendlyErrorMessage(clubsQuery.error);

    return (
      <section
        className={`rounded-3xl border border-rose-200 bg-rose-50 p-8 card-shadow ${className}`.trim()}
      >
        <div className="max-w-2xl space-y-4">
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-rose-700">
            System Notice
          </p>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-rose-900">
            Could not load clubs
          </h2>
          <p className="text-xs leading-relaxed text-rose-800">{message}</p>
          <Button type="button" variant="secondary" onClick={() => clubsQuery.refetch()}>
            Try again
          </Button>
        </div>
      </section>
    );
  }

  const currentUserId = auth.user?.id;

  const filteredClubs = clubsQuery.clubs.filter((club: PublicClub) => {
    if (filterMode === 'mine') {
      const isOwnerOrMember = club.owner.id === currentUserId || club.isMember === true;
      if (!isOwnerOrMember) return false;
    }

    const matchesCategory =
      selectedCategory === 'ALL' || club.category === selectedCategory;
    const matchesSearch =
      club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      club.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className={`space-y-6 ${className}`.trim()}>
      {/* Header & Filter Section */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-[#161326] flex items-center gap-2">
              {title}
              <span className="rounded-full bg-[#FF5A5F]/15 px-2.5 py-0.5 text-xs font-extrabold text-[#FF5A5F] border border-[#FF5A5F]/30">
                {filteredClubs.length}
              </span>
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-slate-500">{description}</p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <IconSearch size={16} />
            </div>
            <input
              type="text"
              placeholder="Search organization or topic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-xs text-[#161326] placeholder:text-slate-400 focus:border-[#FF5A5F] focus:outline-none shadow-sm"
            />
          </div>
        </div>

        {/* Category Pills Bar with Distinct Color Washes */}
        <div className="flex flex-wrap gap-2 pt-1 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            const config = categoryPillConfig[cat];
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider transition-all duration-200 ${
                  active ? config.activeClass : config.inactiveClass
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid List or Designed Empty State */}
      {filteredClubs.length === 0 ? (
        <EmptyState
          title={filterMode === 'mine' ? 'No Enrolled Clubs Found' : 'No Matching Clubs Found'}
          description={
            filterMode === 'mine'
              ? 'You are not currently an enrolled member or lead of any clubs.'
              : 'Try adjusting your search query or selecting a different category filter.'
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredClubs.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </div>
      )}
    </section>
  );
}
