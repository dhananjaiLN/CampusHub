export type NotificationType =
  | 'CLUB_APPROVED'
  | 'CLUB_REJECTED'
  | 'EVENT_PUBLISHED'
  | 'EVENT_UPDATED'
  | 'EVENT_CANCELLED'
  | 'EVENT_COMPLETED'
  | 'EVENT_REGISTRATION_CONFIRMED'
  | 'EVENT_REGISTRATION_CANCELLED'
  | 'MEMBER_ADDED'
  | 'MEMBER_REMOVED'
  | 'MEMBER_PROMOTED'
  | 'MEMBER_DEMOTED';

export type PublicNotification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  clubId: string | null;
  eventId: string | null;
  createdAt: string;
};

export type PaginatedNotifications = {
  items: PublicNotification[];
  page: number;
  limit: number;
  total: number;
  unreadCount: number;
};

export type NotificationsApiResponse<T> = {
  success: true;
  data: T;
};
