export type AnnouncementStatus = 'PUBLISHED' | 'ARCHIVED';

export type PublicAnnouncement = {
  id: string;
  clubId: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
  title: string;
  content: string;
  status: AnnouncementStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateAnnouncementInput = {
  title: string;
  content: string;
};

export type UpdateAnnouncementInput = {
  title?: string;
  content?: string;
  status?: AnnouncementStatus;
};

export type AnnouncementsApiResponse<T> = {
  success: true;
  data: T;
};
