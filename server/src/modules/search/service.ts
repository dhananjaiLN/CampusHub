import type { AuthUser } from '../club/service.js';
import type {
  PaginatedSearchResponse,
  PublicSearchResultAnnouncement,
  PublicSearchResultClub,
  PublicSearchResultEvent,
  SearchAllResponse,
} from './dto.js';
import {
  SearchRepository,
  type RawAnnouncementMatch,
  type RawClubMatch,
  type RawEventMatch,
} from './repository.js';
import type { SearchQueryInput } from './schemas.js';

function getRelevanceTier(nameOrTitle: string, secondaryText: string, query: string): number {
  if (!query) return 4;
  const q = query.toLowerCase();
  const title = nameOrTitle.toLowerCase();
  const secondary = secondaryText.toLowerCase();

  if (title === q) return 1; // Exact name/title match
  if (title.startsWith(q)) return 2; // Prefix match
  if (title.includes(q)) return 3; // Partial title match
  if (secondary.includes(q)) return 4; // Description/content match
  return 5;
}

export class SearchService {
  constructor(private readonly searchRepository: SearchRepository) {}

  private mapClub(item: RawClubMatch): PublicSearchResultClub {
    return {
      type: 'CLUB',
      id: item.id,
      name: item.name,
      description: item.description,
      category: item.category,
      logoUrl: item.logoUrl,
      coverImageUrl: item.coverImageUrl,
      status: item.status,
      owner: {
        id: item.owner.id,
        name: item.owner.name,
      },
      memberCount: item._count.members,
      createdAt: item.createdAt.toISOString(),
    };
  }

  private mapEvent(item: RawEventMatch): PublicSearchResultEvent {
    const regCount = item._count.registrations;
    return {
      type: 'EVENT',
      id: item.id,
      clubId: item.clubId,
      clubName: item.club.name,
      title: item.title,
      description: item.description,
      location: item.location,
      startTime: item.startTime.toISOString(),
      endTime: item.endTime.toISOString(),
      capacity: item.capacity,
      registrationCount: regCount,
      remainingSlots: Math.max(0, item.capacity - regCount),
      status: item.status,
      createdAt: item.createdAt.toISOString(),
    };
  }

  private mapAnnouncement(item: RawAnnouncementMatch): PublicSearchResultAnnouncement {
    return {
      type: 'ANNOUNCEMENT',
      id: item.id,
      clubId: item.clubId,
      clubName: item.club.name,
      authorId: item.authorId,
      authorName: item.author.name,
      title: item.title,
      content: item.content,
      status: item.status,
      createdAt: item.createdAt.toISOString(),
    };
  }

  public async search(
    input: SearchQueryInput,
    currentUser?: AuthUser,
  ): Promise<
    | SearchAllResponse
    | PaginatedSearchResponse<PublicSearchResultClub>
    | PaginatedSearchResponse<PublicSearchResultEvent>
    | PaginatedSearchResponse<PublicSearchResultAnnouncement>
  > {
    const rawQuery = (input.q || '').trim();
    const isBelowMinQuery = rawQuery.length > 0 && rawQuery.length < 2;
    const effectiveQuery = isBelowMinQuery ? '' : rawQuery;

    const { managedClubIds, memberClubIds } = await this.searchRepository.getUserClubAccess(
      currentUser,
    );

    const type = input.type || 'ALL';
    const page = input.page || 1;
    const limit = input.limit || 20;

    if (type === 'CLUB') {
      const clubs = await this.searchRepository.searchClubs(
        effectiveQuery,
        input.category,
        currentUser,
      );

      const sortedClubs = clubs.sort((a, b) => {
        const tierA = getRelevanceTier(a.name, a.description, effectiveQuery);
        const tierB = getRelevanceTier(b.name, b.description, effectiveQuery);
        if (tierA !== tierB) return tierA - tierB;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });

      const total = sortedClubs.length;
      const startIndex = (page - 1) * limit;
      const paginated = sortedClubs.slice(startIndex, startIndex + limit).map(this.mapClub);

      return {
        results: paginated,
        total,
        page,
        limit,
        hasNextPage: startIndex + limit < total,
      };
    }

    if (type === 'EVENT') {
      const events = await this.searchRepository.searchEvents(
        effectiveQuery,
        currentUser,
        managedClubIds,
      );

      const sortedEvents = events.sort((a, b) => {
        const tierA = getRelevanceTier(a.title, a.description + ' ' + (a.location || ''), effectiveQuery);
        const tierB = getRelevanceTier(b.title, b.description + ' ' + (b.location || ''), effectiveQuery);
        if (tierA !== tierB) return tierA - tierB;
        return b.startTime.getTime() - a.startTime.getTime();
      });

      const total = sortedEvents.length;
      const startIndex = (page - 1) * limit;
      const paginated = sortedEvents.slice(startIndex, startIndex + limit).map(this.mapEvent);

      return {
        results: paginated,
        total,
        page,
        limit,
        hasNextPage: startIndex + limit < total,
      };
    }

    if (type === 'ANNOUNCEMENT') {
      const announcements = await this.searchRepository.searchAnnouncements(
        effectiveQuery,
        currentUser,
        memberClubIds,
        managedClubIds,
      );

      const sortedAnnouncements = announcements.sort((a, b) => {
        const tierA = getRelevanceTier(a.title, a.content, effectiveQuery);
        const tierB = getRelevanceTier(b.title, b.content, effectiveQuery);
        if (tierA !== tierB) return tierA - tierB;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });

      const total = sortedAnnouncements.length;
      const startIndex = (page - 1) * limit;
      const paginated = sortedAnnouncements
        .slice(startIndex, startIndex + limit)
        .map(this.mapAnnouncement);

      return {
        results: paginated,
        total,
        page,
        limit,
        hasNextPage: startIndex + limit < total,
      };
    }

    // Default ALL search (Returns top 5 for each section)
    const [clubs, events, announcements] = await Promise.all([
      this.searchRepository.searchClubs(effectiveQuery, input.category, currentUser),
      this.searchRepository.searchEvents(effectiveQuery, currentUser, managedClubIds),
      this.searchRepository.searchAnnouncements(
        effectiveQuery,
        currentUser,
        memberClubIds,
        managedClubIds,
      ),
    ]);

    const sortedClubs = clubs
      .sort((a, b) => {
        const tierA = getRelevanceTier(a.name, a.description, effectiveQuery);
        const tierB = getRelevanceTier(b.name, b.description, effectiveQuery);
        if (tierA !== tierB) return tierA - tierB;
        return b.createdAt.getTime() - a.createdAt.getTime();
      })
      .map(this.mapClub);

    const sortedEvents = events
      .sort((a, b) => {
        const tierA = getRelevanceTier(a.title, a.description + ' ' + (a.location || ''), effectiveQuery);
        const tierB = getRelevanceTier(b.title, b.description + ' ' + (b.location || ''), effectiveQuery);
        if (tierA !== tierB) return tierA - tierB;
        return b.startTime.getTime() - a.startTime.getTime();
      })
      .map(this.mapEvent);

    const sortedAnnouncements = announcements
      .sort((a, b) => {
        const tierA = getRelevanceTier(a.title, a.content, effectiveQuery);
        const tierB = getRelevanceTier(b.title, b.content, effectiveQuery);
        if (tierA !== tierB) return tierA - tierB;
        return b.createdAt.getTime() - a.createdAt.getTime();
      })
      .map(this.mapAnnouncement);

    return {
      clubs: {
        results: sortedClubs.slice(0, 5),
        total: sortedClubs.length,
      },
      events: {
        results: sortedEvents.slice(0, 5),
        total: sortedEvents.length,
      },
      announcements: {
        results: sortedAnnouncements.slice(0, 5),
        total: sortedAnnouncements.length,
      },
    };
  }
}
