import type { Prisma, PrismaClient } from '../../../prisma/generated/client.js';
import type { EventStatus } from '../../../prisma/generated/enums.js';
import { ConflictError } from '../../errors/ConflictError.js';
import { prisma } from '../../lib/prisma.js';

const db = prisma as PrismaClient;

const eventInclude = {
  club: {
    select: {
      id: true,
      ownerId: true,
      status: true,
    },
  },
  registrations: {
    select: {
      userId: true,
    },
  },
  _count: {
    select: {
      registrations: true,
    },
  },
} satisfies Prisma.EventInclude;

const registrationInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} satisfies Prisma.EventRegistrationInclude;

export type EventRecord = Prisma.EventGetPayload<{
  include: typeof eventInclude;
}>;

export type RegistrationRecord = Prisma.EventRegistrationGetPayload<{
  include: typeof registrationInclude;
}>;

export class EventRepository {
  public create(data: Prisma.EventCreateInput): Promise<EventRecord> {
    return db.event.create({
      data,
      include: eventInclude,
    });
  }

  public findById(id: string): Promise<EventRecord | null> {
    return db.event.findUnique({
      where: { id },
      include: eventInclude,
    });
  }

  public findByClub(
    clubId: string,
    statusFilter?: EventStatus[],
  ): Promise<EventRecord[]> {
    return db.event.findMany({
      where: {
        clubId,
        status: statusFilter ? { in: statusFilter } : undefined,
      },
      include: eventInclude,
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  public update(id: string, data: Prisma.EventUpdateInput): Promise<EventRecord> {
    return db.event.update({
      where: { id },
      data,
      include: eventInclude,
    });
  }

  public updateStatus(id: string, status: EventStatus): Promise<EventRecord> {
    return db.event.update({
      where: { id },
      data: { status },
      include: eventInclude,
    });
  }

  public delete(id: string): Promise<EventRecord> {
    return db.event.delete({
      where: { id },
      include: eventInclude,
    });
  }

  public countRegistrations(eventId: string): Promise<number> {
    return db.eventRegistration.count({
      where: { eventId },
    });
  }

  public findRegistration(
    eventId: string,
    userId: string,
  ): Promise<RegistrationRecord | null> {
    return db.eventRegistration.findUnique({
      where: {
        eventId_userId: {
          eventId,
          userId,
        },
      },
      include: registrationInclude,
    });
  }

  public async registerConcurrently(
    eventId: string,
    userId: string,
    capacity: number,
  ): Promise<RegistrationRecord> {
    return db.$transaction(async (tx) => {
      // Database row-level lock on the target Event row
      await tx.$executeRaw`SELECT 1 FROM "Event" WHERE "id" = ${eventId} FOR UPDATE`;

      const currentCount = await tx.eventRegistration.count({
        where: { eventId },
      });

      if (currentCount >= capacity) {
        throw new ConflictError('Event capacity limit reached');
      }

      const existingReg = await tx.eventRegistration.findUnique({
        where: {
          eventId_userId: {
            eventId,
            userId,
          },
        },
        include: registrationInclude,
      });

      if (existingReg) {
        return existingReg;
      }

      const created = await tx.eventRegistration.create({
        data: {
          event: { connect: { id: eventId } },
          user: { connect: { id: userId } },
        },
        include: registrationInclude,
      });

      return created;
    });
  }

  public deleteRegistration(
    eventId: string,
    userId: string,
  ): Promise<RegistrationRecord> {
    return db.eventRegistration.delete({
      where: {
        eventId_userId: {
          eventId,
          userId,
        },
      },
      include: registrationInclude,
    });
  }

  public findRegistrations(eventId: string): Promise<RegistrationRecord[]> {
    return db.eventRegistration.findMany({
      where: { eventId },
      include: registrationInclude,
      orderBy: {
        registeredAt: 'asc',
      },
    });
  }
}
