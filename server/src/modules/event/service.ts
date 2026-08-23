import {
  ClubRole,
  ClubStatus,
  EventStatus,
  NotificationType,
  UserRole,
} from '../../../prisma/generated/enums.js';
import { ConflictError } from '../../errors/ConflictError.js';
import { ForbiddenError } from '../../errors/ForbiddenError.js';
import { NotFoundError } from '../../errors/NotFoundError.js';
import { ClubRepository } from '../club/repository.js';
import type { AuthUser } from '../club/service.js';
import type { NotificationService } from '../notification/service.js';
import {
  toPublicEvent,
  toPublicEventRegistration,
  type PublicEvent,
  type PublicEventRegistration,
} from './dto.js';
import { EventRepository } from './repository.js';
import type { CreateEventInput, UpdateEventInput } from './schemas.js';

export class EventService {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly clubRepository: ClubRepository,
    private readonly notificationService?: NotificationService,
  ) {}

  private async canManageEvents(currentUser: AuthUser, clubId: string, ownerId: string): Promise<boolean> {
    if (currentUser.role === UserRole.ADMIN) return true;
    if (ownerId === currentUser.id) return true;
    const member = await this.clubRepository.findMember(clubId, currentUser.id);
    return member?.role === ClubRole.ADMIN;
  }

  public async createEvent(
    currentUser: AuthUser,
    clubId: string,
    input: CreateEventInput,
  ): Promise<PublicEvent> {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status !== ClubStatus.APPROVED) {
      throw new ForbiddenError('Cannot create events for a club that is not approved');
    }

    const authorized = await this.canManageEvents(currentUser, clubId, club.owner.id);
    if (!authorized) {
      throw new ForbiddenError('Only club admins or system admins can create events');
    }

    const event = await this.eventRepository.create({
      club: { connect: { id: clubId } },
      title: input.title,
      description: input.description,
      location: input.location || null,
      startTime: new Date(input.startTime),
      endTime: new Date(input.endTime),
      capacity: input.capacity,
      status: EventStatus.DRAFT,
    });

    return toPublicEvent(event);
  }

  public async getEvents(
    currentUser: AuthUser | undefined,
    clubId: string,
  ): Promise<PublicEvent[]> {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    let isManager = false;
    if (currentUser) {
      isManager = await this.canManageEvents(currentUser, clubId, club.owner.id);
    }

    if (club.status !== ClubStatus.APPROVED) {
      if (!isManager) {
        throw new NotFoundError('Club not found');
      }
    }

    let statusFilter: EventStatus[] | undefined;
    if (!isManager) {
      statusFilter = [EventStatus.PUBLISHED, EventStatus.COMPLETED];
    }

    const events = await this.eventRepository.findByClub(clubId, statusFilter);

    return events.map((e) => toPublicEvent(e, currentUser?.id));
  }

  public async getEvent(
    currentUser: AuthUser | undefined,
    clubId: string,
    eventId: string,
  ): Promise<PublicEvent> {
    const event = await this.eventRepository.findById(eventId);

    if (!event || event.clubId !== clubId) {
      throw new NotFoundError('Event not found');
    }

    let isManager = false;
    if (currentUser) {
      isManager = await this.canManageEvents(currentUser, clubId, event.club.ownerId);
    }

    if (event.club.status !== ClubStatus.APPROVED) {
      if (!isManager) {
        throw new NotFoundError('Event not found');
      }
    }

    if (
      event.status === EventStatus.DRAFT ||
      event.status === EventStatus.CANCELLED
    ) {
      if (!isManager) {
        throw new NotFoundError('Event not found');
      }
    }

    return toPublicEvent(event, currentUser?.id);
  }

  public async updateEvent(
    currentUser: AuthUser,
    clubId: string,
    eventId: string,
    input: UpdateEventInput,
  ): Promise<PublicEvent> {
    const event = await this.eventRepository.findById(eventId);

    if (!event || event.clubId !== clubId) {
      throw new NotFoundError('Event not found');
    }

    const authorized = await this.canManageEvents(currentUser, clubId, event.club.ownerId);
    if (!authorized) {
      throw new ForbiddenError('Insufficient permissions to update event');
    }

    if (input.capacity !== undefined) {
      const currentRegs = await this.eventRepository.countRegistrations(eventId);
      if (input.capacity < currentRegs) {
        throw new ConflictError(
          `Cannot reduce capacity to ${input.capacity} because there are already ${currentRegs} active registrations`,
        );
      }
    }

    const updated = await this.eventRepository.update(eventId, {
      title: input.title,
      description: input.description,
      location: input.location !== undefined ? input.location || null : undefined,
      startTime: input.startTime ? new Date(input.startTime) : undefined,
      endTime: input.endTime ? new Date(input.endTime) : undefined,
      capacity: input.capacity,
    });

    if (this.notificationService && event.status === EventStatus.PUBLISHED) {
      const registrants = await this.eventRepository.findRegistrations(eventId);
      const recipientIds = registrants
        .map((r) => r.userId)
        .filter((id) => id !== currentUser.id);

      if (recipientIds.length > 0) {
        await this.notificationService.notifyUsers({
          userIds: recipientIds,
          type: NotificationType.EVENT_UPDATED,
          title: 'Event Updated',
          message: `'${updated.title}' details have been updated.`,
          clubId,
          eventId,
        });
      }
    }

    return toPublicEvent(updated);
  }

  public async publishEvent(
    currentUser: AuthUser,
    clubId: string,
    eventId: string,
  ): Promise<PublicEvent> {
    const event = await this.eventRepository.findById(eventId);

    if (!event || event.clubId !== clubId) {
      throw new NotFoundError('Event not found');
    }

    const authorized = await this.canManageEvents(currentUser, clubId, event.club.ownerId);
    if (!authorized) {
      throw new ForbiddenError('Insufficient permissions to publish event');
    }

    if (event.status !== EventStatus.DRAFT) {
      throw new ConflictError('Only DRAFT events can be published');
    }

    const updated = await this.eventRepository.updateStatus(eventId, EventStatus.PUBLISHED);

    if (this.notificationService) {
      const members = await this.clubRepository.findMembers(clubId);
      const recipientIds = members
        .map((m) => m.user.id)
        .filter((id) => id !== currentUser.id);

      if (recipientIds.length > 0) {
        await this.notificationService.notifyUsers({
          userIds: recipientIds,
          type: NotificationType.EVENT_PUBLISHED,
          title: 'New Event Published',
          message: `'${updated.title}' has been published.`,
          clubId,
          eventId,
        });
      }
    }

    return toPublicEvent(updated);
  }

  public async cancelEvent(
    currentUser: AuthUser,
    clubId: string,
    eventId: string,
  ): Promise<PublicEvent> {
    const event = await this.eventRepository.findById(eventId);

    if (!event || event.clubId !== clubId) {
      throw new NotFoundError('Event not found');
    }

    const authorized = await this.canManageEvents(currentUser, clubId, event.club.ownerId);
    if (!authorized) {
      throw new ForbiddenError('Insufficient permissions to cancel event');
    }

    if (event.status !== EventStatus.PUBLISHED) {
      throw new ConflictError('Only PUBLISHED events can be cancelled');
    }

    const updated = await this.eventRepository.updateStatus(eventId, EventStatus.CANCELLED);

    if (this.notificationService) {
      const registrants = await this.eventRepository.findRegistrations(eventId);
      const recipientIds = registrants
        .map((r) => r.userId)
        .filter((id) => id !== currentUser.id);

      if (recipientIds.length > 0) {
        await this.notificationService.notifyUsers({
          userIds: recipientIds,
          type: NotificationType.EVENT_CANCELLED,
          title: 'Event Cancelled',
          message: `'${updated.title}' has been cancelled.`,
          clubId,
          eventId,
        });
      }
    }

    return toPublicEvent(updated);
  }

  public async completeEvent(
    currentUser: AuthUser,
    clubId: string,
    eventId: string,
  ): Promise<PublicEvent> {
    const event = await this.eventRepository.findById(eventId);

    if (!event || event.clubId !== clubId) {
      throw new NotFoundError('Event not found');
    }

    const authorized = await this.canManageEvents(currentUser, clubId, event.club.ownerId);
    if (!authorized) {
      throw new ForbiddenError('Insufficient permissions to complete event');
    }

    if (event.status !== EventStatus.PUBLISHED) {
      throw new ConflictError('Only PUBLISHED events can be marked as completed');
    }

    const updated = await this.eventRepository.updateStatus(eventId, EventStatus.COMPLETED);

    if (this.notificationService) {
      const registrants = await this.eventRepository.findRegistrations(eventId);
      const recipientIds = registrants
        .map((r) => r.userId)
        .filter((id) => id !== currentUser.id);

      if (recipientIds.length > 0) {
        await this.notificationService.notifyUsers({
          userIds: recipientIds,
          type: NotificationType.EVENT_COMPLETED,
          title: 'Event Completed',
          message: `'${updated.title}' has been marked as completed.`,
          clubId,
          eventId,
        });
      }
    }

    return toPublicEvent(updated);
  }

  public async deleteEvent(
    currentUser: AuthUser,
    clubId: string,
    eventId: string,
  ): Promise<PublicEvent> {
    const event = await this.eventRepository.findById(eventId);

    if (!event || event.clubId !== clubId) {
      throw new NotFoundError('Event not found');
    }

    const authorized = await this.canManageEvents(currentUser, clubId, event.club.ownerId);
    if (!authorized) {
      throw new ForbiddenError('Insufficient permissions to delete event');
    }

    const regCount = await this.eventRepository.countRegistrations(eventId);
    if (regCount > 0) {
      throw new ConflictError(
        'Cannot delete event with active registrations. Cancel the event instead.',
      );
    }

    const deleted = await this.eventRepository.delete(eventId);

    return toPublicEvent(deleted);
  }

  public async registerForEvent(
    currentUser: AuthUser,
    eventId: string,
  ): Promise<PublicEventRegistration> {
    const event = await this.eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (event.status !== EventStatus.PUBLISHED) {
      throw new ForbiddenError('Cannot register for an event that is not published');
    }

    if (event.club.status !== ClubStatus.APPROVED) {
      throw new ForbiddenError('Cannot register for an event belonging to an unapproved club');
    }

    const registration = await this.eventRepository.registerConcurrently(
      eventId,
      currentUser.id,
      event.capacity,
    );

    if (this.notificationService) {
      await this.notificationService.notifyUser({
        userId: currentUser.id,
        type: NotificationType.EVENT_REGISTRATION_CONFIRMED,
        title: 'Registration Confirmed',
        message: `You are registered for '${event.title}'.`,
        clubId: event.clubId,
        eventId,
      });
    }

    return toPublicEventRegistration(registration);
  }

  public async unregisterFromEvent(
    currentUser: AuthUser,
    eventId: string,
  ): Promise<PublicEventRegistration> {
    const event = await this.eventRepository.findById(eventId);

    if (!event) {
      throw new NotFoundError('Event not found');
    }

    if (event.status !== EventStatus.PUBLISHED) {
      throw new ForbiddenError('Cannot unregister from an event that is not published');
    }

    const existing = await this.eventRepository.findRegistration(eventId, currentUser.id);

    if (!existing) {
      throw new NotFoundError('You are not registered for this event');
    }

    const removed = await this.eventRepository.deleteRegistration(eventId, currentUser.id);

    if (this.notificationService) {
      await this.notificationService.notifyUser({
        userId: currentUser.id,
        type: NotificationType.EVENT_REGISTRATION_CANCELLED,
        title: 'Registration Cancelled',
        message: `Your registration for '${event.title}' has been cancelled.`,
        clubId: event.clubId,
        eventId,
      });
    }

    return toPublicEventRegistration(removed);
  }

  public async getEventRegistrations(
    currentUser: AuthUser,
    clubId: string,
    eventId: string,
  ): Promise<PublicEventRegistration[]> {
    const event = await this.eventRepository.findById(eventId);

    if (!event || event.clubId !== clubId) {
      throw new NotFoundError('Event not found');
    }

    const authorized = await this.canManageEvents(currentUser, clubId, event.club.ownerId);
    if (!authorized) {
      throw new ForbiddenError('Only event managers can view registration lists');
    }

    const registrations = await this.eventRepository.findRegistrations(eventId);

    return registrations.map((r) => toPublicEventRegistration(r));
  }
}
