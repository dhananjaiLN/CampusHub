import { z } from 'zod';
import { AnnouncementStatus } from '../../../prisma/generated/enums.js';

export const createAnnouncementSchema = z
  .object({
    title: z.string().trim().min(3).max(150),
    content: z.string().trim().min(5).max(5000),
  })
  .strict();

export const updateAnnouncementSchema = z
  .object({
    title: z.string().trim().min(3).max(150).optional(),
    content: z.string().trim().min(5).max(5000).optional(),
    status: z.nativeEnum(AnnouncementStatus).optional(),
  })
  .strict();

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;
