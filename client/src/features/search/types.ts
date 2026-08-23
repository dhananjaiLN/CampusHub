export type SearchType = 'ALL' | 'CLUB' | 'EVENT' | 'ANNOUNCEMENT';

export type PublicSearchResultClub = {
  type: 'CLUB';
  id: string;
  name: string;
  description: string;
  category: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  status: string;
  owner: {
    id: string;
    name: string;
  };
  memberCount: number;
  createdAt: string;
};

export type PublicSearchResultEvent = {
  type: 'EVENT';
  id: string;
  clubId: string;
  clubName: string;
  title: string;
  description: string;
  location: string | null;
  startTime: string;
  endTime: string;
  capacity: number;
  registrationCount: number;
  remainingSlots: number;
  status: string;
  createdAt: string;
};

export type PublicSearchResultAnnouncement = {
  type: 'ANNOUNCEMENT';
  id: string;
  clubId: string;
  clubName: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  status: string;
  createdAt: string;
};

export type PaginatedSearchResponse<T> = {
  results: T[];
  total: number;
  page: number;
  limit: number;
  hasNextPage: boolean;
};

export type CappedSection<T> = {
  results: T[];
  total: number;
};

export type SearchAllResponse = {
  clubs: CappedSection<PublicSearchResultClub>;
  events: CappedSection<PublicSearchResultEvent>;
  announcements: CappedSection<PublicSearchResultAnnouncement>;
};

export type SearchParams = {
  q?: string;
  type?: SearchType;
  category?: string;
  page?: number;
  limit?: number;
};
