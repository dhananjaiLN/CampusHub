import { z } from 'zod';
import { clubCategories } from './types';

const clubNameSchema = z
  .string()
  .trim()
  .min(3, 'Club name must be at least 3 characters')
  .max(100, 'Club name must be at most 100 characters');

const clubDescriptionSchema = z
  .string()
  .trim()
  .min(10, 'Description must be at least 10 characters')
  .max(1000, 'Description must be at most 1000 characters');

const clubUrlSchema = z.string().trim().or(z.literal('')).optional();

export const createClubSchema = z.object({
  name: clubNameSchema,
  description: clubDescriptionSchema,
  category: z.enum(clubCategories),
  logoUrl: clubUrlSchema,
  coverImageUrl: clubUrlSchema,
});

export type CreateClubInput = z.infer<typeof createClubSchema>;
