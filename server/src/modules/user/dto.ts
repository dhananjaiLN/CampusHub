import type { User } from '../../../prisma/generated/client.js';
import type { UserRole } from '../../../prisma/generated/enums.js';

export type PublicUser = Pick<User, 'id' | 'name' | 'email' | 'role' | 'createdAt' | 'updatedAt'>;

export function toPublicUser(
  user: Pick<User, 'id' | 'name' | 'email' | 'createdAt' | 'updatedAt'> & { role?: UserRole },
): PublicUser {
  const { id, name, email, role = 'STUDENT', createdAt, updatedAt } = user;

  return {
    id,
    name,
    email,
    role: role as UserRole,
    createdAt,
    updatedAt,
  };
}
