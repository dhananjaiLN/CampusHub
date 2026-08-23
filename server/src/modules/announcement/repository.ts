import type { Prisma, PrismaClient } from '../../../prisma/generated/client.js';
import type { AnnouncementStatus } from '../../../prisma/generated/enums.js';
import { prisma } from '../../lib/prisma.js';

const db = prisma as PrismaClient;

const announcementInclude = {
  author: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} satisfies Prisma.AnnouncementInclude;

export type AnnouncementRecord = Prisma.AnnouncementGetPayload<{
  include: typeof announcementInclude;
}>;

export class AnnouncementRepository {
  public create(data: Prisma.AnnouncementCreateInput): Promise<AnnouncementRecord> {
    return db.announcement.create({
      data,
      include: announcementInclude,
    });
  }

  public findById(id: string): Promise<AnnouncementRecord | null> {
    return db.announcement.findUnique({
      where: { id },
      include: announcementInclude,
    });
  }

  public findByClub(
    clubId: string,
    statusFilter?: AnnouncementStatus[],
  ): Promise<AnnouncementRecord[]> {
    return db.announcement.findMany({
      where: {
        clubId,
        status: statusFilter ? { in: statusFilter } : undefined,
      },
      include: announcementInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  public update(
    id: string,
    data: Prisma.AnnouncementUpdateInput,
  ): Promise<AnnouncementRecord> {
    return db.announcement.update({
      where: { id },
      data,
      include: announcementInclude,
    });
  }

  public updateStatus(
    id: string,
    status: AnnouncementStatus,
  ): Promise<AnnouncementRecord> {
    return db.announcement.update({
      where: { id },
      data: { status },
      include: announcementInclude,
    });
  }

  public delete(id: string): Promise<AnnouncementRecord> {
    return db.announcement.delete({
      where: { id },
      include: announcementInclude,
    });
  }
}
