import type { User } from '../../../prisma/generated/client.js';
import type { EventStatus } from '../../../prisma/generated/enums.js';

type EventWithCountsAndClub = {
  id: string;
  clubId: string;
  title: string;
  description: string;
  location: string | null;
  startTime: Date;
  endTime: Date;
  capacity: number;
  status: EventStatus;
  createdAt: Date;
  updatedAt: Date;
  registrations?: { userId: string }[];
  _count?: {
    registrations: number;
  };
};

type EventRegistrationWithUser = {
  eventId: string;
  userId: string;
  registeredAt: Date;
  user: Pick<User, 'id' | 'name' | 'email'>;
};

export type PublicEvent = {
  id: string;
  clubId: string;
  title: string;
  description: string;
  location: string | null;
  startTime: Date;
  endTime: Date;
  capacity: number;
  status: EventStatus;
  registrationCount: number;
  remainingSlots: number;
  isRegistered?: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicEventRegistration = {
  eventId: string;
  user: Pick<User, 'id' | 'name' | 'email'>;
  registeredAt: Date;
};

export function toPublicEvent(
  event: EventWithCountsAndClub,
  currentUserId?: string,
  registrationCountOverride?: number,
): PublicEvent {
  const registrationCount =
    registrationCountOverride ?? event._count?.registrations ?? 0;
  const remainingSlots = Math.max(0, event.capacity - registrationCount);
  const isRegistered = currentUserId
    ? event.registrations?.some((r) => r.userId === currentUserId) ?? false
    : false;

  return {
    id: event.id,
    clubId: event.clubId,
    title: event.title,
    description: event.description,
    location: event.location,
    startTime: event.startTime,
    endTime: event.endTime,
    capacity: event.capacity,
    status: event.status,
    registrationCount,
    remainingSlots,
    isRegistered,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

export function toPublicEventRegistration(
  reg: EventRegistrationWithUser,
): PublicEventRegistration {
  return {
    eventId: reg.eventId,
    user: {
      id: reg.user.id,
      name: reg.user.name,
      email: reg.user.email,
    },
    registeredAt: reg.registeredAt,
  };
}
