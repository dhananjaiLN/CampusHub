import {
  AnnouncementStatus,
  ClubRole,
  ClubStatus,
  NotificationType,
  UserRole,
} from '../../../prisma/generated/enums.js';
import { ForbiddenError } from '../../errors/ForbiddenError.js';
import { NotFoundError } from '../../errors/NotFoundError.js';
import { ClubRepository } from '../club/repository.js';
import type { AuthUser } from '../club/service.js';
import type { NotificationService } from '../notification/service.js';
import { toPublicAnnouncement, type PublicAnnouncement } from './dto.js';
import { AnnouncementRepository } from './repository.js';
import type {
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
} from './schemas.js';

export class AnnouncementService {
  constructor(
    private readonly announcementRepository: AnnouncementRepository,
    private readonly clubRepository: ClubRepository,
    private readonly notificationService?: NotificationService,
  ) {}

  private async canManageAnnouncements(
    currentUser: AuthUser,
    clubId: string,
    ownerId: string,
  ): Promise<boolean> {
    if (currentUser.role === UserRole.ADMIN) return true;
    if (ownerId === currentUser.id) return true;
    const member = await this.clubRepository.findMember(clubId, currentUser.id);
    return member?.role === ClubRole.ADMIN;
  }

  private async canViewAnnouncements(
    currentUser: AuthUser | undefined,
    clubId: string,
    ownerId: string,
  ): Promise<boolean> {
    if (!currentUser) return false;
    if (currentUser.role === UserRole.ADMIN) return true;
    if (ownerId === currentUser.id) return true;
    const member = await this.clubRepository.findMember(clubId, currentUser.id);
    return !!member;
  }

  public async createAnnouncement(
    currentUser: AuthUser,
    clubId: string,
    input: CreateAnnouncementInput,
  ): Promise<PublicAnnouncement> {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status !== ClubStatus.APPROVED) {
      throw new ForbiddenError('Cannot create announcements for a club that is not approved');
    }

    const authorized = await this.canManageAnnouncements(
      currentUser,
      clubId,
      club.owner.id,
    );
    if (!authorized) {
      throw new ForbiddenError(
        'Only club admins or system admins can create announcements',
      );
    }

    const announcement = await this.announcementRepository.create({
      club: { connect: { id: clubId } },
      author: { connect: { id: currentUser.id } },
      title: input.title,
      content: input.content,
      status: AnnouncementStatus.PUBLISHED,
    });

    if (this.notificationService) {
      try {
        const members = await this.clubRepository.findMembers(clubId);
        const recipientIds = members
          .map((m) => m.user.id)
          .filter((id) => id !== currentUser.id);

        if (recipientIds.length > 0) {
          await this.notificationService.notifyUsers({
            userIds: recipientIds,
            type: NotificationType.ANNOUNCEMENT_CREATED,
            title: `New Announcement - ${club.name}`,
            message: `${club.name} posted: '${announcement.title}'`,
            clubId,
          });
        }
      } catch {
        // Best-effort notification delivery per design
      }
    }

    return toPublicAnnouncement(announcement);
  }

  public async getAnnouncements(
    currentUser: AuthUser | undefined,
    clubId: string,
  ): Promise<PublicAnnouncement[]> {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    const canManage = currentUser
      ? await this.canManageAnnouncements(currentUser, clubId, club.owner.id)
      : false;

    if (club.status !== ClubStatus.APPROVED) {
      if (!canManage) {
        throw new NotFoundError('Club not found');
      }
    }

    const canView = currentUser
      ? await this.canViewAnnouncements(currentUser, clubId, club.owner.id)
      : false;

    if (!canView) {
      throw new ForbiddenError('Only club members or admins can view announcements');
    }

    let statusFilter: AnnouncementStatus[] | undefined;
    if (!canManage) {
      statusFilter = [AnnouncementStatus.PUBLISHED];
    }

    const announcements = await this.announcementRepository.findByClub(
      clubId,
      statusFilter,
    );

    return announcements.map((a) => toPublicAnnouncement(a));
  }

  public async updateAnnouncement(
    currentUser: AuthUser,
    clubId: string,
    announcementId: string,
    input: UpdateAnnouncementInput,
  ): Promise<PublicAnnouncement> {
    const announcement = await this.announcementRepository.findById(announcementId);

    if (!announcement || announcement.clubId !== clubId) {
      throw new NotFoundError('Announcement not found');
    }

    const club = await this.clubRepository.findById(clubId);
    if (!club) {
      throw new NotFoundError('Club not found');
    }

    const authorized = await this.canManageAnnouncements(
      currentUser,
      clubId,
      club.owner.id,
    );
    if (!authorized) {
      throw new ForbiddenError('Insufficient permissions to update announcement');
    }

    const updated = await this.announcementRepository.update(announcementId, {
      title: input.title,
      content: input.content,
      status: input.status,
    });

    return toPublicAnnouncement(updated);
  }

  public async deleteAnnouncement(
    currentUser: AuthUser,
    clubId: string,
    announcementId: string,
  ): Promise<PublicAnnouncement> {
    const announcement = await this.announcementRepository.findById(announcementId);

    if (!announcement || announcement.clubId !== clubId) {
      throw new NotFoundError('Announcement not found');
    }

    const club = await this.clubRepository.findById(clubId);
    if (!club) {
      throw new NotFoundError('Club not found');
    }

    const authorized = await this.canManageAnnouncements(
      currentUser,
      clubId,
      club.owner.id,
    );
    if (!authorized) {
      throw new ForbiddenError('Insufficient permissions to delete announcement');
    }

    const updated = await this.announcementRepository.updateStatus(
      announcementId,
      AnnouncementStatus.ARCHIVED,
    );

    return toPublicAnnouncement(updated);
  }
}
