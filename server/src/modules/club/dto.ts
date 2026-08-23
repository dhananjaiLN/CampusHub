import type { User } from '../../../prisma/generated/client.js';
import type { ClubCategory, ClubRole, ClubStatus } from '../../../prisma/generated/enums.js';

type PublicClubOwner = Pick<User, 'id' | 'name' | 'email'>;

type ClubWithOwnerAndMemberCount = {
  id: string;
  name: string;
  description: string;
  category: ClubCategory;
  logoUrl: string | null;
  coverImageUrl: string | null;
  status: ClubStatus;
  createdAt: Date;
  updatedAt: Date;
  owner: PublicClubOwner;
  _count: {
    members: number;
  };
};

type ClubMemberWithUser = {
  role: ClubRole;
  joinedAt: Date;
  user: Pick<User, 'id' | 'name' | 'email'>;
};

export type PublicClub = {
  id: string;
  name: string;
  description: string;
  category: ClubCategory;
  logoUrl: string | null;
  coverImageUrl: string | null;
  status: ClubStatus;
  createdAt: Date;
  updatedAt: Date;
  owner: PublicClubOwner;
  memberCount: number;
};

export type PublicClubMember = Pick<User, 'id' | 'name' | 'email'> & {
  role: ClubRole;
  joinedAt: Date;
};

export function toPublicClub(club: ClubWithOwnerAndMemberCount): PublicClub {
  const {
    id,
    name,
    description,
    category,
    logoUrl,
    coverImageUrl,
    status,
    createdAt,
    updatedAt,
    owner,
  } = club;

  return {
    id,
    name,
    description,
    category,
    logoUrl,
    coverImageUrl,
    status,
    createdAt,
    updatedAt,
    owner: {
      id: owner.id,
      name: owner.name,
      email: owner.email,
    },
    memberCount: club._count.members,
  };
}

export function toPublicClubMember(clubMember: ClubMemberWithUser): PublicClubMember {
  const { role, joinedAt, user } = clubMember;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    joinedAt,
  };
}

