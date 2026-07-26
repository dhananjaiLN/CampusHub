import type { RegisterInput } from './schemas.js';
import { hashPassword } from '../../lib/password.js';
import { UserRepository } from './repository.js';

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async register(input: RegisterInput) {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new Error('Email already registered');
    }

    const passwordHash = await hashPassword(input.password);

    return this.userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });
  }
}
