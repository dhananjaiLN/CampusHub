import { z } from 'zod';
import { ClubCategory } from '../../../prisma/generated/enums.js';

export const searchQuerySchema = z.object({
  q: z.string().optional().default(''),
  type: z
    .preprocess(
      (val) => {
        if (typeof val !== 'string' || !val) return 'ALL';
        const upper = val.toUpperCase();
        if (upper === 'ALL RESULTS') return 'ALL';
        if (upper === 'BULLETINS' || upper === 'ANNOUNCEMENTS') return 'ANNOUNCEMENT';
        if (upper === 'CLUBS') return 'CLUB';
        if (upper === 'EVENTS') return 'EVENT';
        return upper;
      },
      z.enum(['ALL', 'CLUB', 'EVENT', 'ANNOUNCEMENT']).default('ALL'),
    )
    .optional()
    .default('ALL'),
  category: z
    .preprocess(
      (val) => (val === '' || val === 'ALL' || val === null ? undefined : val),
      z.nativeEnum(ClubCategory).optional(),
    )
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
