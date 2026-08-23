import { ClubCategory, ClubRole } from '../../generated/enums.js';
import { z } from 'zod';

const clubNameSchema = z.string().trim().min(3).max(100);
const clubDescriptionSchema = z.string().trim().min(10).max(1000);
const clubCategorySchema = z.nativeEnum(ClubCategory);
const clubUrlSchema = z.string().trim().or(z.literal(''));

export const createClubSchema = z.object({
  name: clubNameSchema,
  description: clubDescriptionSchema,
  category: clubCategorySchema,
  logoUrl: clubUrlSchema.optional(),
  coverImageUrl: clubUrlSchema.optional(),
});

export const updateClubSchema = createClubSchema.partial().strict();

export const updateMemberRoleSchema = z
  .object({
    role: z.nativeEnum(ClubRole),
  })
  .strict();

export type CreateClubInput = z.infer<typeof createClubSchema>;
export type UpdateClubInput = z.infer<typeof updateClubSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;

