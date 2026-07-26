import type { RegisterInput } from './schemas.js';
import { hashPassword } from '../../lib/password.js';
import { UserRepository } from './repository.js';
import { toPublicUser } from './dto.js';
import { ConflictError } from '../../errors/ConflictError.js';

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async register(input: RegisterInput) {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    const passwordHash = await hashPassword(input.password);

    const createdUser = await this.userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return toPublicUser(createdUser);
  }
}
