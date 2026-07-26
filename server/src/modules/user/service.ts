import type { LoginInput, RegisterInput, UpdateProfileInput } from './schemas.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import { UserRepository } from './repository.js';
import { toPublicUser } from './dto.js';
import { ConflictError } from '../../errors/ConflictError.js';
import { UnauthorizedError } from '../../errors/UnauthorizedError.js';
import { generateAccessToken } from '../../lib/jwt.js';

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

  public async login(input: LoginInput) {
    const user = await this.userRepository.findByEmail(input.email);

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await verifyPassword(input.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const accessToken = generateAccessToken({
      id: user.id,
      email: user.email,
    });

    return {
      accessToken,
      user: toPublicUser(user),
    };
  }

  public async updateProfile(userId: string, input: UpdateProfileInput) {
    const updatedUser = await this.userRepository.updateName(userId, input.name);

    return toPublicUser(updatedUser);
  }
}
