import type { Notification, Prisma, PrismaClient } from '../../../prisma/generated/client.js';
import { prisma } from '../../lib/prisma.js';

const db = prisma as PrismaClient;

export class NotificationRepository {
  public create(data: Prisma.NotificationCreateInput): Promise<Notification> {
    return db.notification.create({ data });
  }

  public async createMany(data: Prisma.NotificationCreateManyInput[]): Promise<void> {
    if (data.length === 0) return;
    await db.notification.createMany({ data });
  }

  public findByUser(userId: string, page: number, limit: number): Promise<Notification[]> {
    const skip = (page - 1) * limit;
    return db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  }

  public countByUser(userId: string): Promise<number> {
    return db.notification.count({ where: { userId } });
  }

  public countUnreadByUser(userId: string): Promise<number> {
    return db.notification.count({ where: { userId, read: false } });
  }

  public findByIdAndUser(id: string, userId: string): Promise<Notification | null> {
    return db.notification.findFirst({
      where: { id, userId },
    });
  }

  public async hasRecentDuplicate(
    userId: string,
    type: Prisma.EnumNotificationTypeFilter | Notification['type'],
    title: string,
    clubId?: string | null,
    eventId?: string | null,
    withinSeconds: number = 60,
  ): Promise<boolean> {
    const since = new Date(Date.now() - withinSeconds * 1000);
    const existing = await db.notification.findFirst({
      where: {
        userId,
        type,
        title,
        clubId: clubId ?? null,
        eventId: eventId ?? null,
        createdAt: { gte: since },
      },
    });
    return !!existing;
  }

  public async markAsRead(id: string, userId: string): Promise<Notification | null> {
    const existing = await this.findByIdAndUser(id, userId);
    if (!existing) return null;

    return db.notification.update({
      where: { id },
      data: { read: true },
    });
  }

  public async markAllAsRead(userId: string): Promise<void> {
    await db.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  public async delete(id: string, userId: string): Promise<Notification | null> {
    const existing = await this.findByIdAndUser(id, userId);
    if (!existing) return null;

    return db.notification.delete({
      where: { id },
    });
  }

  public async deleteAll(userId: string): Promise<number> {
    const result = await db.notification.deleteMany({
      where: { userId },
    });
    return result.count;
  }
}
