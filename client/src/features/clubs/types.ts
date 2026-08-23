export const clubCategories = [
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

export type ClubCategory = (typeof clubCategories)[number];

export type ClubOwner = {
  id: string;
  name: string;
  email: string;
};

export type PublicClub = {
  id: string;
  name: string;
  description: string;
  category: ClubCategory;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  logoUrl: string | null;
  coverImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  owner: ClubOwner;
  memberCount: number;
  isMember?: boolean;
};

export type PublicClubMember = {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
};

export type ClubsApiResponse<T> = {
  success: true;
  data: T;
};
