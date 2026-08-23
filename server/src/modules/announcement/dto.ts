import type { User } from '../../../prisma/generated/client.js';
import type { AnnouncementStatus } from '../../../prisma/generated/enums.js';

type AnnouncementWithAuthor = {
  id: string;
  clubId: string;
  authorId: string;
  title: string;
  content: string;
  status: AnnouncementStatus;
  createdAt: Date;
  updatedAt: Date;
  author: Pick<User, 'id' | 'name' | 'email'>;
};

export type PublicAnnouncement = {
  id: string;
  clubId: string;
  author: Pick<User, 'id' | 'name' | 'email'>;
  title: string;
  content: string;
  status: AnnouncementStatus;
  createdAt: Date;
  updatedAt: Date;
};

export function toPublicAnnouncement(
  announcement: AnnouncementWithAuthor,
): PublicAnnouncement {
  return {
    id: announcement.id,
    clubId: announcement.clubId,
    author: {
      id: announcement.author.id,
      name: announcement.author.name,
      email: announcement.author.email,
    },
    title: announcement.title,
    content: announcement.content,
    status: announcement.status,
    createdAt: announcement.createdAt,
    updatedAt: announcement.updatedAt,
  };
}
