import { useState } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import {
  IconArrowRight,
  IconCalendar,
  IconClub,
  IconEvent,
  IconMapPin,
  IconNews,
  IconSearch,
  IconSparkles,
  IconX,
} from '@/components/Icons';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { useSearch } from '@/features/search/use-search';
import type {
  PaginatedSearchResponse,
  PublicSearchResultAnnouncement,
  PublicSearchResultClub,
  PublicSearchResultEvent,
  SearchAllResponse,
  SearchType,
} from '@/features/search/types';
import { ClubCard } from '@/features/clubs/ClubCard';
import { useClubs } from '@/features/clubs/use-clubs';
import type { PublicClub } from '@/features/clubs/types';
import { ClubEventsModal } from '@/features/events/ClubEventsModal';
import { ClubAnnouncementsModal } from '@/features/announcements/ClubAnnouncementsModal';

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
] as const;

const categoryPillConfig: Record<
  string,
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
};

export function SearchPage() {
  const {
    searchTerm,
    setSearchTerm,
    activeType,
    selectedCategory,
    currentPage,
    queryMode,
    data,
    isLoading,
    error,
    handleTypeChange,
    handleCategoryChange,
    handlePageChange,
  } = useSearch();

  // Load real existing campus clubs for discovery view when query is empty
  const { clubs: discoveryClubs, isLoading: isClubsLoading } = useClubs();

  // Modal context states for active event/announcement targets
  const [selectedClubForModal, setSelectedClubForModal] = useState<any>(null);
  const [activeModalType, setActiveModalType] = useState<'events' | 'announcements' | 'members' | null>(null);

  const isAllType = activeType === 'ALL';
  const allData = isAllType ? (data as SearchAllResponse) : null;
  const singleData = !isAllType ? (data as PaginatedSearchResponse<any>) : null;

  const totalResultsCount = isAllType && allData
    ? allData.clubs.total + allData.events.total + allData.announcements.total
    : singleData
    ? singleData.total
    : 0;

  const openClubModal = (clubId: string, clubName: string, type: 'events' | 'announcements' | 'members') => {
    setSelectedClubForModal({ id: clubId, name: clubName, owner: { id: '' } });
    setActiveModalType(type);
  };

  // Filter real existing discovery clubs by selected category if user clicks a category pill in discovery mode
  const filteredDiscoveryClubs = discoveryClubs.filter((c: PublicClub) => {
    if (selectedCategory && selectedCategory !== 'ALL') {
      return c.category === selectedCategory;
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Search Bar Banner Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 card-shadow">
        <div className="relative z-10 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
              <IconSparkles size={14} className="text-amber-600" />
              <span>Unified Campus Intelligence & Search</span>
            </div>
            <h1 className="mt-3 font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#161326]">
              Global Search & Discovery
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 font-medium max-w-xl">
              Search student organizations, upcoming events, bulletin announcements, and campus activities in one place.
            </p>
          </div>

          {/* Search Input Control */}
          <div className="relative max-w-2xl">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              <IconSearch size={20} />
            </div>
            <input
              type="text"
              placeholder="Search by club name, event title, topic, or announcement content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-10 py-3.5 text-sm text-[#161326] placeholder:text-slate-400 focus:border-[#FF5A5F] focus:outline-none shadow-sm transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700"
              >
                <IconX size={16} />
              </button>
            )}
          </div>

          {/* Type Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            {[
              { id: 'ALL', label: 'All Results', icon: <IconSparkles size={14} /> },
              { id: 'CLUB', label: 'Clubs', icon: <IconClub size={14} /> },
              { id: 'EVENT', label: 'Events', icon: <IconEvent size={14} /> },
              { id: 'ANNOUNCEMENT', label: 'Bulletins', icon: <IconNews size={14} /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTypeChange(tab.id as SearchType)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  activeType === tab.id
                    ? 'bg-[#161326] text-white shadow-md'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#161326]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 pt-1 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = (selectedCategory || 'ALL') === cat;
              const config = categoryPillConfig[cat] || categoryPillConfig.ALL;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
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
      </div>

      {/* STATE 1: EMPTY QUERY DISCOVERY VIEW */}
      {queryMode === 'EMPTY' && (
        <div className="space-y-8 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <IconSparkles size={18} className="text-[#FF5A5F]" />
              <h2 className="font-heading text-xl font-bold text-[#161326]">Explore Campus Organizations</h2>
              <Badge variant="student">{filteredDiscoveryClubs.length}</Badge>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {selectedCategory && selectedCategory !== 'ALL' ? `Filtered by ${selectedCategory}` : 'Showing all approved clubs'}
            </span>
          </div>

          {isClubsLoading ? (
            <LoadingSkeleton count={3} type="card" />
          ) : filteredDiscoveryClubs.length === 0 ? (
            <EmptyState
              title="No Organizations Found"
              description={
                selectedCategory && selectedCategory !== 'ALL'
                  ? `There are currently no approved clubs in the ${selectedCategory} category.`
                  : 'No student organizations are available at this time.'
              }
              actionLabel="Show All Categories"
              onAction={() => handleCategoryChange('ALL')}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredDiscoveryClubs.map((club: PublicClub) => (
                <ClubCard key={club.id} club={club} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* STATE 2: 1-CHARACTER MINIMUM QUERY GUIDANCE */}
      {queryMode === 'MIN_GUIDANCE' && (
        <div className="rounded-3xl border border-indigo-100 bg-indigo-50/50 p-8 text-center space-y-3 card-shadow animate-fadeIn">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <IconSearch size={24} />
          </div>
          <h3 className="font-heading text-lg font-bold text-[#161326]">Type at least 2 characters to search</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Please enter 2 or more characters to search across student organizations, upcoming events, and bulletin announcements.
          </p>
        </div>
      )}

      {/* STATE 3: 2+ CHARACTERS SEARCH RESULTS & API STATES */}
      {queryMode === 'SEARCH' && (
        <>
          {/* Query Status Bar */}
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <p>
              Showing results for <span className="font-bold text-[#161326]">"{searchTerm.trim()}"</span>
            </p>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 font-bold border border-slate-200">
              {totalResultsCount} Matches Found
            </span>
          </div>

          {/* Loading Skeleton State */}
          {isLoading ? (
            <LoadingSkeleton count={4} type="card" />
          ) : error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 card-shadow text-rose-800 space-y-2">
              <h3 className="font-heading text-lg font-bold text-rose-900">Search Service Unavailable</h3>
              <p className="text-xs">{error}</p>
            </div>
          ) : totalResultsCount === 0 ? (
            <EmptyState
              title="No Matching Results Found"
              description={`We couldn't find anything matching "${searchTerm.trim()}". Try checking for spelling errors, using simpler keywords, or clearing your category filters.`}
              actionLabel="Clear Search"
              onAction={() => setSearchTerm('')}
            />
          ) : isAllType && allData ? (
            /* ALL SEARCH LAYOUT: Render Capped Sections (Top 5 Clubs, Top 5 Events, Top 5 Bulletins) */
            <div className="space-y-12">
              {/* Capped Section 1: Clubs */}
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <IconClub size={18} className="text-indigo-600" />
                    <h2 className="font-heading text-xl font-bold text-[#161326]">Student Organizations</h2>
                    <Badge variant="student">{allData.clubs.total}</Badge>
                  </div>
                  {allData.clubs.total > 5 && (
                    <button
                      onClick={() => handleTypeChange('CLUB')}
                      className="text-xs font-bold text-[#FF5A5F] hover:underline flex items-center gap-1"
                    >
                      <span>See all {allData.clubs.total} clubs</span>
                      <IconArrowRight size={14} />
                    </button>
                  )}
                </div>

                {allData.clubs.results.length === 0 ? (
                  <p className="py-4 text-xs font-medium text-slate-500 italic">No clubs matching this query.</p>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {allData.clubs.results.map((club) => (
                      <ClubCard key={club.id} club={club as any} />
                    ))}
                  </div>
                )}
              </section>

              {/* Capped Section 2: Events */}
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <IconEvent size={18} className="text-[#FF5A5F]" />
                    <h2 className="font-heading text-xl font-bold text-[#161326]">Upcoming Campus Events</h2>
                    <Badge variant="published">{allData.events.total}</Badge>
                  </div>
                  {allData.events.total > 5 && (
                    <button
                      onClick={() => handleTypeChange('EVENT')}
                      className="text-xs font-bold text-[#FF5A5F] hover:underline flex items-center gap-1"
                    >
                      <span>See all {allData.events.total} events</span>
                      <IconArrowRight size={14} />
                    </button>
                  )}
                </div>

                {allData.events.results.length === 0 ? (
                  <p className="py-4 text-xs font-medium text-slate-500 italic">No events matching this query.</p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {allData.events.results.map((evt) => {
                      const startDate = new Date(evt.startTime);
                      const monthStr = startDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                      const dayStr = startDate.getDate();

                      return (
                        <div
                          key={evt.id}
                          className="rounded-3xl border border-slate-200 bg-white p-5 card-shadow flex flex-col justify-between space-y-4"
                        >
                          <div className="flex items-start gap-4">
                            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 font-heading text-indigo-700">
                              <span className="text-[10px] font-black uppercase tracking-wider">{monthStr}</span>
                              <span className="text-lg font-black text-[#161326]">{dayStr}</span>
                            </div>
                            <div className="space-y-1 flex-1 min-w-0">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600">
                                {evt.clubName}
                              </span>
                              <h3 className="font-heading text-base font-bold text-[#161326] truncate">{evt.title}</h3>
                              <p className="text-xs text-slate-600 line-clamp-2">{evt.description}</p>
                              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                                <span className="flex items-center gap-1"><IconCalendar size={12} /> {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                {evt.location && <span className="flex items-center gap-1"><IconMapPin size={12} /> {evt.location}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-500">
                              {evt.remainingSlots} slots remaining
                            </span>
                            <Button
                              variant="secondary"
                              onClick={() => openClubModal(evt.clubId, evt.clubName, 'events')}
                              className="text-xs py-1.5 px-3"
                            >
                              View Event
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Capped Section 3: Announcements */}
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <IconNews size={18} className="text-amber-600" />
                    <h2 className="font-heading text-xl font-bold text-[#161326]">Bulletin Announcements</h2>
                    <Badge variant="pending">{allData.announcements.total}</Badge>
                  </div>
                  {allData.announcements.total > 5 && (
                    <button
                      onClick={() => handleTypeChange('ANNOUNCEMENT')}
                      className="text-xs font-bold text-[#FF5A5F] hover:underline flex items-center gap-1"
                    >
                      <span>See all {allData.announcements.total} bulletins</span>
                      <IconArrowRight size={14} />
                    </button>
                  )}
                </div>

                {allData.announcements.results.length === 0 ? (
                  <p className="py-4 text-xs font-medium text-slate-500 italic">No bulletin announcements matching this query.</p>
                ) : (
                  <div className="space-y-3">
                    {allData.announcements.results.map((ann) => (
                      <div
                        key={ann.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 card-shadow space-y-2"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
                              {ann.clubName}
                            </span>
                            <h3 className="font-heading text-base font-bold text-[#161326]">{ann.title}</h3>
                          </div>
                          <span className="text-[10px] font-medium text-slate-400 shrink-0">
                            {new Date(ann.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{ann.content}</p>
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[11px] text-slate-500">By {ann.authorName}</span>
                          <button
                            onClick={() => openClubModal(ann.clubId, ann.clubName, 'announcements')}
                            className="text-xs font-bold text-amber-800 hover:underline"
                          >
                            Read Bulletin →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : singleData ? (
            /* SINGLE-TYPE PAGINATED RESULT LIST */
            <div className="space-y-6">
              {activeType === 'CLUB' && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {(singleData.results as PublicSearchResultClub[]).map((club) => (
                    <ClubCard key={club.id} club={club as any} />
                  ))}
                </div>
              )}

              {activeType === 'EVENT' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {(singleData.results as PublicSearchResultEvent[]).map((evt) => {
                    const startDate = new Date(evt.startTime);
                    const monthStr = startDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                    const dayStr = startDate.getDate();

                    return (
                      <div
                        key={evt.id}
                        className="rounded-3xl border border-slate-200 bg-white p-5 card-shadow flex flex-col justify-between space-y-4"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 font-heading text-indigo-700">
                            <span className="text-[10px] font-black uppercase tracking-wider">{monthStr}</span>
                            <span className="text-lg font-black text-[#161326]">{dayStr}</span>
                          </div>
                          <div className="space-y-1 flex-1 min-w-0">
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600">
                              {evt.clubName}
                            </span>
                            <h3 className="font-heading text-base font-bold text-[#161326] truncate">{evt.title}</h3>
                            <p className="text-xs text-slate-600 line-clamp-2">{evt.description}</p>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                              <span className="flex items-center gap-1"><IconCalendar size={12} /> {startDate.toLocaleString()}</span>
                              {evt.location && <span className="flex items-center gap-1"><IconMapPin size={12} /> {evt.location}</span>}
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500">
                            {evt.remainingSlots} slots remaining
                          </span>
                          <Button
                            variant="secondary"
                            onClick={() => openClubModal(evt.clubId, evt.clubName, 'events')}
                            className="text-xs py-1.5 px-3"
                          >
                            View Event
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeType === 'ANNOUNCEMENT' && (
                <div className="space-y-3">
                  {(singleData.results as PublicSearchResultAnnouncement[]).map((ann) => (
                    <div
                      key={ann.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 card-shadow space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
                            {ann.clubName}
                          </span>
                          <h3 className="font-heading text-base font-bold text-[#161326]">{ann.title}</h3>
                        </div>
                        <span className="text-[10px] font-medium text-slate-400 shrink-0">
                          {new Date(ann.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{ann.content}</p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">By {ann.authorName}</span>
                        <button
                          onClick={() => openClubModal(ann.clubId, ann.clubName, 'announcements')}
                          className="text-xs font-bold text-amber-800 hover:underline"
                        >
                          Read Bulletin →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination Controls */}
              {singleData.total > singleData.limit && (
                <div className="flex items-center justify-between pt-6 border-t border-slate-200">
                  <Button
                    variant="secondary"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    Previous Page
                  </Button>

                  <span className="text-xs font-bold text-slate-600">
                    Page {currentPage} of {Math.ceil(singleData.total / singleData.limit)}
                  </span>

                  <Button
                    variant="secondary"
                    disabled={!singleData.hasNextPage}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next Page
                  </Button>
                </div>
              )}
            </div>
          ) : null}
        </>
      )}

      {/* Target Club Modals when clicking Search Results */}
      {selectedClubForModal && activeModalType === 'events' && (
        <ClubEventsModal
          club={selectedClubForModal}
          isOpen={true}
          onClose={() => setActiveModalType(null)}
        />
      )}

      {selectedClubForModal && activeModalType === 'announcements' && (
        <ClubAnnouncementsModal
          club={selectedClubForModal}
          isOpen={true}
          onClose={() => setActiveModalType(null)}
        />
      )}
    </div>
  );
}
