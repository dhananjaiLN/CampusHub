import type { Prisma, PrismaClient } from '../../generated/client.js';
import type { ClubCategory, ClubRole } from '../../generated/enums.js';
import { prisma } from '../../lib/prisma.js';

type ClubWithOwnerAndMemberCount = {
  id: string;
  name: string;
  description: string;
  category: ClubCategory;
  logoUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  owner: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    members: number;
  };
};

type ClubMemberWithUser = {
  role: ClubRole;
  joinedAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

const db = prisma as unknown as PrismaClient;

const clubWithCreatorAndMemberCountInclude = {
  creator: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  _count: {
    select: {
      members: true,
    },
  },
} satisfies Prisma.ClubInclude;

const clubMemberWithUserInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} satisfies Prisma.ClubMemberInclude;

function mapClub(club: {
  id: string;
  name: string;
  description: string;
  category: ClubCategory;
  logoImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  creator: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    members: number;
  };
}): ClubWithOwnerAndMemberCount {
  return {
    id: club.id,
    name: club.name,
    description: club.description,
    category: club.category,
    logoUrl: club.logoImageUrl,
    coverImageUrl: club.coverImageUrl,
    createdAt: club.createdAt,
    updatedAt: club.updatedAt,
    owner: {
      id: club.creator.id,
      name: club.creator.name,
      email: club.creator.email,
    },
    _count: {
      members: club._count.members,
    },
  };
}

export class ClubRepository {
  public create(data: Prisma.ClubCreateInput): Promise<ClubWithOwnerAndMemberCount> {
    return db.club
      .create({
        data,
        include: clubWithCreatorAndMemberCountInclude,
      })
      .then((club) => mapClub(club));
  }

  public findById(id: string): Promise<ClubWithOwnerAndMemberCount | null> {
    return db.club
      .findUnique({
        where: {
          id,
        },
        include: clubWithCreatorAndMemberCountInclude,
      })
      .then((club) => (club ? mapClub(club) : null));
  }

  public findByName(name: string): Promise<ClubWithOwnerAndMemberCount | null> {
    return db.club
      .findFirst({
        where: {
          name,
        },
        include: clubWithCreatorAndMemberCountInclude,
      })
      .then((club) => (club ? mapClub(club) : null));
  }

  public findAll(): Promise<ClubWithOwnerAndMemberCount[]> {
    return db.club
      .findMany({
        include: clubWithCreatorAndMemberCountInclude,
        orderBy: {
          createdAt: 'desc',
        },
      })
      .then((clubs) => clubs.map((club) => mapClub(club)));
  }

  public update(id: string, data: Prisma.ClubUpdateInput): Promise<ClubWithOwnerAndMemberCount> {
    return db.club
      .update({
        where: {
          id,
        },
        data,
        include: clubWithCreatorAndMemberCountInclude,
      })
      .then((club) => mapClub(club));
  }

  public delete(id: string): Promise<ClubWithOwnerAndMemberCount> {
    return db.club
      .delete({
        where: {
          id,
        },
        include: clubWithCreatorAndMemberCountInclude,
      })
      .then((club) => mapClub(club));
  }

  public addMember(data: Prisma.ClubMemberCreateInput): Promise<ClubMemberWithUser> {
    return db.clubMember.create({
      data,
      include: clubMemberWithUserInclude,
    });
  }

  public findMember(clubId: string, userId: string): Promise<ClubMemberWithUser | null> {
    return db.clubMember.findUnique({
      where: {
        clubId_userId: {
          clubId,
          userId,
        },
      },
      include: clubMemberWithUserInclude,
    });
  }

  public removeMember(clubId: string, userId: string): Promise<ClubMemberWithUser> {
    return db.clubMember.delete({
      where: {
        clubId_userId: {
          clubId,
          userId,
        },
      },
      include: clubMemberWithUserInclude,
    });
  }
}
