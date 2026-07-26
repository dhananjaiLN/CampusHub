import type { User } from '@prisma/client';

export type PublicUser = Pick<User, 'id' | 'name' | 'email' | 'createdAt' | 'updatedAt'>;

export function toPublicUser(user: User): PublicUser {
  const { id, name, email, createdAt, updatedAt } = user;

  return {
    id,
    name,
    email,
    createdAt,
    updatedAt,
  };
}
