import type { NotificationType } from '../../../prisma/generated/enums.js';
import { NotFoundError } from '../../errors/NotFoundError.js';
import {
  toPublicNotification,
  type PaginatedNotifications,
  type PublicNotification,
} from './dto.js';
import { NotificationRepository } from './repository.js';

export type CreateNotificationParams = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  clubId?: string;
  eventId?: string;
};

export type CreateBulkNotificationsParams = {
  userIds: string[];
  type: NotificationType;
  title: string;
  message: string;
  clubId?: string;
  eventId?: string;
};

export class NotificationService {
  constructor(private readonly notificationRepository: NotificationRepository) {}

  public async notifyUser(params: CreateNotificationParams): Promise<PublicNotification | null> {
    const isDuplicate = await this.notificationRepository.hasRecentDuplicate(
      params.userId,
      params.type,
      params.title,
      params.clubId,
      params.eventId,
      30,
    );

    if (isDuplicate) {
      return null;
    }

    const notification = await this.notificationRepository.create({
      user: { connect: { id: params.userId } },
      type: params.type,
      title: params.title,
      message: params.message,
      clubId: params.clubId || null,
      eventId: params.eventId || null,
    });

    return toPublicNotification(notification);
  }

  public async notifyUsers(params: CreateBulkNotificationsParams): Promise<void> {
    const uniqueUserIds = Array.from(new Set(params.userIds));
    if (uniqueUserIds.length === 0) return;

    // Filter out users who received an identical notification within the last 30 seconds
    const filteredUserIds: string[] = [];
    for (const userId of uniqueUserIds) {
      const isDuplicate = await this.notificationRepository.hasRecentDuplicate(
        userId,
        params.type,
        params.title,
        params.clubId,
        params.eventId,
        30,
      );
      if (!isDuplicate) {
        filteredUserIds.push(userId);
      }
    }

    if (filteredUserIds.length === 0) return;

    const data = filteredUserIds.map((userId) => ({
      userId,
      type: params.type,
      title: params.title,
      message: params.message,
      clubId: params.clubId || null,
      eventId: params.eventId || null,
    }));

    await this.notificationRepository.createMany(data);
  }

  public async getUserNotifications(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedNotifications> {
    const [items, total, unreadCount] = await Promise.all([
      this.notificationRepository.findByUser(userId, page, limit),
      this.notificationRepository.countByUser(userId),
      this.notificationRepository.countUnreadByUser(userId),
    ]);

    return {
      items: items.map(toPublicNotification),
      page,
      limit,
      total,
      unreadCount,
    };
  }

  public async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.countUnreadByUser(userId);
  }

  public async markAsRead(userId: string, notificationId: string): Promise<PublicNotification> {
    const updated = await this.notificationRepository.markAsRead(notificationId, userId);
    if (!updated) {
      throw new NotFoundError('Notification not found');
    }
    return toPublicNotification(updated);
  }

  public async markAllAsRead(userId: string): Promise<{ count: number }> {
    const unreadBefore = await this.notificationRepository.countUnreadByUser(userId);
    await this.notificationRepository.markAllAsRead(userId);
    return { count: unreadBefore };
  }

  public async deleteNotification(userId: string, notificationId: string): Promise<PublicNotification> {
    const deleted = await this.notificationRepository.delete(notificationId, userId);
    if (!deleted) {
      throw new NotFoundError('Notification not found');
    }
    return toPublicNotification(deleted);
  }

  public async clearAllNotifications(userId: string): Promise<{ count: number }> {
    const count = await this.notificationRepository.deleteAll(userId);
    return { count };
  }
}
