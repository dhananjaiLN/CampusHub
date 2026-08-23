import type { Notification } from '../../../prisma/generated/client.js';
import type { NotificationType } from '../../../prisma/generated/enums.js';

export type PublicNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  clubId: string | null;
  eventId: string | null;
  createdAt: Date;
};

export type PaginatedNotifications = {
  items: PublicNotification[];
  page: number;
  limit: number;
  total: number;
  unreadCount: number;
};

export function toPublicNotification(notification: Notification): PublicNotification {
  return {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    read: notification.read,
    clubId: notification.clubId,
    eventId: notification.eventId,
    createdAt: notification.createdAt,
  };
}
