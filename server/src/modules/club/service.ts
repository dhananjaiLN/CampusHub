import type { CreateClubInput, UpdateClubInput } from './schemas.js';
import { ClubRole } from '../../generated/enums.js';
import { ConflictError } from '../../errors/ConflictError.js';
import { ForbiddenError } from '../../errors/ForbiddenError.js';
import { NotFoundError } from '../../errors/NotFoundError.js';
import { toPublicClub, toPublicClubMember } from './dto.js';
import { ClubRepository } from './repository.js';

export class ClubService {
  constructor(private readonly clubRepository: ClubRepository) {}

  public async createClub(userId: string, input: CreateClubInput) {
    const existingClub = await this.clubRepository.findByName(input.name);

    if (existingClub) {
      throw new ConflictError('Club name already exists');
    }

    const createdClub = await this.clubRepository.create({
      name: input.name,
      description: input.description,
      category: input.category,
      logoImageUrl: input.logoUrl,
      coverImageUrl: input.coverImageUrl,
      creator: {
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

  public async getClub(clubId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    return toPublicClub(club);
  }

  public async getClubs() {
    const clubs = await this.clubRepository.findAll();

    return clubs.map((club) => toPublicClub(club));
  }

  public async updateClub(userId: string, clubId: string, input: UpdateClubInput) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.owner.id !== userId) {
      throw new ForbiddenError('Only club owner can update this club');
    }

    if (input.name) {
      const existingClub = await this.clubRepository.findByName(input.name);

      if (existingClub && existingClub.id !== club.id) {
        throw new ConflictError('Club name already exists');
      }
    }

    const updatedClub = await this.clubRepository.update(clubId, {
      name: input.name,
      description: input.description,
      category: input.category,
      logoImageUrl: input.logoUrl,
      coverImageUrl: input.coverImageUrl,
    });

    return toPublicClub(updatedClub);
  }

  public async deleteClub(userId: string, clubId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
    }

    if (club.owner.id !== userId) {
      throw new ForbiddenError('Only club owner can delete this club');
    }

    const deletedClub = await this.clubRepository.delete(clubId);

    return toPublicClub(deletedClub);
  }

  public async joinClub(userId: string, clubId: string) {
    const club = await this.clubRepository.findById(clubId);

    if (!club) {
      throw new NotFoundError('Club not found');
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

    const existingMember = await this.clubRepository.findMember(clubId, userId);

    if (!existingMember) {
      throw new NotFoundError('You are not a member of this club');
    }

    const member = await this.clubRepository.removeMember(clubId, userId);

    return toPublicClubMember(member);
  }
}
