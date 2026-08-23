import type { CreateClubInput, UpdateClubInput } from './schemas.js';
import { ClubRole, ClubStatus, NotificationType, UserRole } from '../../../prisma/generated/enums.js';
import { ConflictError } from '../../errors/ConflictError.js';
import { ForbiddenError } from '../../errors/ForbiddenError.js';
import { NotFoundError } from '../../errors/NotFoundError.js';
import { toPublicClub, toPublicClubMember } from './dto.js';
import { ClubRepository } from './repository.js';
import type { NotificationService } from '../notification/service.js';

export type AuthUser = {
  id: string;
  role: UserRole;
};

export class ClubService {
  constructor(
    private readonly clubRepository: ClubRepository,
    private readonly notificationService?: NotificationService,
  ) {}

  public async createClub(userId: string, input: CreateClubInput) {
    const existingClub = await this.clubRepository.findByName(input.name);

    if (existingClub) {
      throw new ConflictError('Club name already exists');
    }

    const createdClub = await this.clubRepository.create({
      name: input.name,
      description: input.description,
      category: input.category,
      logoUrl: input.logoUrl,
      coverImageUrl: input.coverImageUrl,
      status: ClubStatus.PENDING,
      owner: {
        connect: {
          id: userId,
        },
      },
      members: {
        create: {
          user: {
            connect: {
              id: userId,
            },
          },
          role: ClubRole.ADMIN,
        },
      },
    });

    return toPublicClub(createdClub);
  }

  public async getClub(clubId: string, currentUser?: AuthUser) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status === ClubStatus.APPROVED) {
      return toPublicClub(club);
    }

    if (currentUser) {
      const isAdmin = currentUser.role === UserRole.ADMIN;
      const isOwner = club.owner.id === currentUser.id;

      if (isAdmin || isOwner) {
        return toPublicClub(club);
      }
    }

    throw new NotFoundError('Club not found');
  }

  public async getClubs() {
    const clubs = await this.clubRepository.findAll(ClubStatus.APPROVED);

    return clubs.map((club) => toPublicClub(club));
  }

  public async updateClub(currentUser: AuthUser, clubId: string, input: UpdateClubInput) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    const isAdmin = currentUser.role === UserRole.ADMIN;
    const isOwner = club.owner.id === currentUser.id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenError('Only club owner or admin can update this club');
    }

    if (input.name) {
      const existingClub = await this.clubRepository.findByName(input.name);

      if (existingClub && existingClub.id !== club.id) {
        throw new ConflictError('Club name already exists');
      }
    }

    let targetStatus = club.status;
    if (isOwner && club.status === ClubStatus.REJECTED) {
      targetStatus = ClubStatus.PENDING;
    }

    const updatedClub = await this.clubRepository.update(clubId, {
      name: input.name,
      description: input.description,
      category: input.category,
      logoUrl: input.logoUrl,
      coverImageUrl: input.coverImageUrl,
      status: targetStatus,
    });

    return toPublicClub(updatedClub);
  }

  public async deleteClub(currentUser: AuthUser, clubId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    const isAdmin = currentUser.role === UserRole.ADMIN;
    const isOwner = club.owner.id === currentUser.id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenError('Only club owner or admin can delete this club');
    }

    const deletedClub = await this.clubRepository.delete(clubId);

    return toPublicClub(deletedClub);
  }

  public async joinClub(userId: string, clubId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status !== ClubStatus.APPROVED) {
      throw new ForbiddenError('Cannot join a club that is not approved');
    }

    const existingMember = await this.clubRepository.findMember(clubId, userId);

    if (existingMember) {
      throw new ConflictError('You are already a member of this club');
    }

    const member = await this.clubRepository.addMember({
      club: {
        connect: {
          id: clubId,
        },
      },
      user: {
        connect: {
          id: userId,
        },
      },
      role: ClubRole.MEMBER,
    });

    return toPublicClubMember(member);
  }

  public async leaveClub(userId: string, clubId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status !== ClubStatus.APPROVED) {
      throw new ForbiddenError('Cannot leave a club that is not approved');
    }

    const existingMember = await this.clubRepository.findMember(clubId, userId);

    if (!existingMember) {
      throw new NotFoundError('You are not a member of this club');
    }

    const member = await this.clubRepository.removeMember(clubId, userId);

    return toPublicClubMember(member);
  }

  public async approveClub(adminUser: AuthUser, clubId: string) {
    if (adminUser.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Admin access required');
    }

    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status !== ClubStatus.PENDING) {
      throw new ConflictError('Only pending clubs can be approved');
    }

    const approvedClub = await this.clubRepository.updateStatus(clubId, ClubStatus.APPROVED);

    if (this.notificationService) {
      await this.notificationService.notifyUser({
        userId: club.owner.id,
        type: NotificationType.CLUB_APPROVED,
        title: 'Club Approved',
        message: `Your club '${club.name}' has been approved.`,
        clubId: club.id,
      });
    }

    return toPublicClub(approvedClub);
  }

  public async rejectClub(adminUser: AuthUser, clubId: string) {
    if (adminUser.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Admin access required');
    }

    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status !== ClubStatus.PENDING) {
      throw new ConflictError('Only pending clubs can be rejected');
    }

    const rejectedClub = await this.clubRepository.updateStatus(clubId, ClubStatus.REJECTED);

    if (this.notificationService) {
      await this.notificationService.notifyUser({
        userId: club.owner.id,
        type: NotificationType.CLUB_REJECTED,
        title: 'Club Request Rejected',
        message: `Your club '${club.name}' request was rejected.`,
        clubId: club.id,
      });
    }

    return toPublicClub(rejectedClub);
  }

  public async getPendingClubs(adminUser: AuthUser) {
    if (adminUser.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Admin access required');
    }

    const pendingClubs = await this.clubRepository.findPending();

    return pendingClubs.map((club) => toPublicClub(club));
  }

  public async getClubMembers(currentUser: AuthUser, clubId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.status !== ClubStatus.APPROVED) {
      const isAdmin = currentUser.role === UserRole.ADMIN;
      const isOwner = club.owner.id === currentUser.id;

      if (!isAdmin && !isOwner) {
        throw new NotFoundError('Club not found');
      }
    }

    const members = await this.clubRepository.findMembers(clubId);

    return members.map((member) => toPublicClubMember(member));
  }

  public async removeClubMember(currentUser: AuthUser, clubId: string, targetUserId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (targetUserId === club.owner.id) {
      throw new ForbiddenError('Cannot remove the club owner');
    }

    const isAdmin = currentUser.role === UserRole.ADMIN;
    const isOwner = club.owner.id === currentUser.id;
    const callerMember = await this.clubRepository.findMember(clubId, currentUser.id);
    const isClubAdmin = callerMember?.role === ClubRole.ADMIN;

    if (!isAdmin && !isOwner && !isClubAdmin) {
      throw new ForbiddenError('Insufficient permissions to remove members');
    }

    const targetMember = await this.clubRepository.findMember(clubId, targetUserId);

    if (!targetMember) {
      throw new NotFoundError('Member not found in this club');
    }

    const removedMember = await this.clubRepository.removeMember(clubId, targetUserId);

    if (this.notificationService && targetUserId !== currentUser.id) {
      await this.notificationService.notifyUser({
        userId: targetUserId,
        type: NotificationType.MEMBER_REMOVED,
        title: 'Removed from Club',
        message: `You were removed from '${club.name}'.`,
        clubId: club.id,
      });
    }

    return toPublicClubMember(removedMember);
  }

  public async updateClubMemberRole(
    currentUser: AuthUser,
    clubId: string,
    targetUserId: string,
    newRole: ClubRole,
  ) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (targetUserId === club.owner.id) {
      throw new ForbiddenError('Cannot modify the club owner role');
    }

    const isAdmin = currentUser.role === UserRole.ADMIN;
    const isOwner = club.owner.id === currentUser.id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenError('Only club owner or system admin can update member roles');
    }

    const targetMember = await this.clubRepository.findMember(clubId, targetUserId);

    if (!targetMember) {
      throw new NotFoundError('Member not found in this club');
    }

    const updatedMember = await this.clubRepository.updateMemberRole(
      clubId,
      targetUserId,
      newRole,
    );

    if (this.notificationService && targetUserId !== currentUser.id) {
      const isPromoted = newRole === ClubRole.ADMIN;
      await this.notificationService.notifyUser({
        userId: targetUserId,
        type: isPromoted ? NotificationType.MEMBER_PROMOTED : NotificationType.MEMBER_DEMOTED,
        title: isPromoted ? 'Promoted to Club Admin' : 'Demoted to Member',
        message: isPromoted
          ? `You were promoted to Admin in '${club.name}'.`
          : `Your role in '${club.name}' was changed to Member.`,
        clubId: club.id,
      });
    }

    return toPublicClubMember(updatedMember);
  }
}
