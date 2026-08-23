import type { PrismaClient } from '../../../prisma/generated/client.js';
import {
  AnnouncementStatus,
  ClubCategory,
  ClubRole,
  ClubStatus,
  EventStatus,
  UserRole,
} from '../../../prisma/generated/enums.js';
import { prisma } from '../../lib/prisma.js';
import type { AuthUser } from '../club/service.js';

const db = prisma as PrismaClient;

export type RawClubMatch = {
  id: string;
  name: string;
  description: string;
  category: ClubCategory;
  logoUrl: string | null;
  coverImageUrl: string | null;
  ownerId: string;
  status: ClubStatus;
  createdAt: Date;
  owner: {
    id: string;
    name: string;
  };
  _count: {
    members: number;
  };
};

export type RawEventMatch = {
  id: string;
  clubId: string;
  title: string;
  description: string;
  location: string | null;
  startTime: Date;
  endTime: Date;
  capacity: number;
  status: EventStatus;
  createdAt: Date;
  club: {
    id: string;
    name: string;
  };
  _count: {
    registrations: number;
  };
};

export type RawAnnouncementMatch = {
  id: string;
  clubId: string;
  authorId: string;
  title: string;
  content: string;
  status: AnnouncementStatus;
  createdAt: Date;
  club: {
    id: string;
    name: string;
  };
  author: {
    id: string;
    name: string;
  };
};

export class SearchRepository {
  /**
   * Returns user's managed club IDs and member club IDs for visibility calculation
   */
  public async getUserClubAccess(currentUser?: AuthUser): Promise<{
    managedClubIds: string[];
    memberClubIds: string[];
  }> {
    if (!currentUser) {
      return { managedClubIds: [], memberClubIds: [] };
    }

    if (currentUser.role === UserRole.ADMIN) {
      const allClubs = await db.club.findMany({ select: { id: true } });
      const ids = allClubs.map((c) => c.id);
      return { managedClubIds: ids, memberClubIds: ids };
    }

    const [ownedClubs, memberships] = await Promise.all([
      db.club.findMany({
        where: { ownerId: currentUser.id },
        select: { id: true },
      }),
      db.clubMember.findMany({
        where: { userId: currentUser.id },
        select: { clubId: true, role: true },
      }),
    ]);

    const ownedIds = ownedClubs.map((c) => c.id);
    const adminMemberIds = memberships
      .filter((m) => m.role === ClubRole.ADMIN)
      .map((m) => m.clubId);
    const managedClubIds = Array.from(new Set([...ownedIds, ...adminMemberIds]));

    const memberClubIds = Array.from(new Set(memberships.map((m) => m.clubId)));

    return { managedClubIds, memberClubIds };
  }

  /**
   * Search clubs matching query and visibility rules
   */
  public async searchClubs(
    query: string,
    category?: ClubCategory,
    currentUser?: AuthUser,
  ): Promise<RawClubMatch[]> {
    const trimmed = query.trim().toLowerCase();

    // Visibility filter
    let statusWhere: any = { status: ClubStatus.APPROVED };
    if (currentUser) {
      if (currentUser.role === UserRole.ADMIN) {
        statusWhere = {}; // Admin can see any club
      } else {
        statusWhere = {
          OR: [{ status: ClubStatus.APPROVED }, { ownerId: currentUser.id }],
        };
      }
    }

    const clubs = await db.club.findMany({
      where: {
        AND: [
          statusWhere,
          category ? { category } : {},
          trimmed
            ? {
                OR: [
                  { name: { contains: trimmed, mode: 'insensitive' } },
                  { description: { contains: trimmed, mode: 'insensitive' } },
                ],
              }
            : {},
        ],
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            members: true,
          },
        },
      },
    });

    return clubs;
  }

  /**
   * Search events matching query and visibility rules
   */
  public async searchEvents(
    query: string,
    currentUser?: AuthUser,
    managedClubIds: string[] = [],
  ): Promise<RawEventMatch[]> {
    const trimmed = query.trim().toLowerCase();

    // Event visibility filter
    let eventVisibilityFilter: any;
    if (currentUser?.role === UserRole.ADMIN) {
      eventVisibilityFilter = {}; // Admin sees all events
    } else if (managedClubIds.length > 0) {
      eventVisibilityFilter = {
        OR: [
          { status: { in: [EventStatus.PUBLISHED, EventStatus.COMPLETED] } },
          { clubId: { in: managedClubIds } },
        ],
      };
    } else {
      eventVisibilityFilter = {
        status: { in: [EventStatus.PUBLISHED, EventStatus.COMPLETED] },
      };
    }

    const events = await db.event.findMany({
      where: {
        AND: [
          { club: { status: ClubStatus.APPROVED } },
          eventVisibilityFilter,
          trimmed
            ? {
                OR: [
                  { title: { contains: trimmed, mode: 'insensitive' } },
                  { description: { contains: trimmed, mode: 'insensitive' } },
                  { location: { contains: trimmed, mode: 'insensitive' } },
                ],
              }
            : {},
        ],
      },
      include: {
        club: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    });

    return events;
  }

  /**
   * Search announcements matching query and visibility rules
   */
  public async searchAnnouncements(
    query: string,
    currentUser?: AuthUser,
    memberClubIds: string[] = [],
    managedClubIds: string[] = [],
  ): Promise<RawAnnouncementMatch[]> {
    const trimmed = query.trim().toLowerCase();

    // Announcements are only visible to members of the club or system admin
    if (!currentUser) {
      return []; // Unauthenticated users cannot view announcements
    }

    let clubAccessFilter: any;
    if (currentUser.role === UserRole.ADMIN) {
      clubAccessFilter = {};
    } else {
      if (memberClubIds.length === 0) {
        return [];
      }
      clubAccessFilter = { clubId: { in: memberClubIds } };
    }

    let statusFilter: any;
    if (currentUser.role === UserRole.ADMIN) {
      statusFilter = {};
    } else if (managedClubIds.length > 0) {
      statusFilter = {
        OR: [
          { status: AnnouncementStatus.PUBLISHED },
          { clubId: { in: managedClubIds } },
        ],
      };
    } else {
      statusFilter = { status: AnnouncementStatus.PUBLISHED };
    }

    const announcements = await db.announcement.findMany({
      where: {
        AND: [
          { club: { status: ClubStatus.APPROVED } },
          clubAccessFilter,
          statusFilter,
          trimmed
            ? {
                OR: [
                  { title: { contains: trimmed, mode: 'insensitive' } },
                  { content: { contains: trimmed, mode: 'insensitive' } },
                ],
              }
            : {},
        ],
      },
      include: {
        club: {
          select: {
            id: true,
            name: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return announcements;
  }
}
