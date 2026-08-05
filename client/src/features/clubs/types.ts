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
  logoUrl: string | null;
  coverImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  owner: ClubOwner;
  memberCount: number;
};

export type ClubsApiResponse<T> = {
  success: true;
  data: T;
};
