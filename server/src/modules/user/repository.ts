import type { Prisma, User } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';

export class UserRepository {
  public create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
  }

  public findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  public findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: {
        id,
      },
    });
  }
}
