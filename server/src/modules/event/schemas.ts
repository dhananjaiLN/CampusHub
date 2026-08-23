import { z } from 'zod';
import { EventStatus } from '../../../prisma/generated/enums.js';

const eventTitleSchema = z.string().trim().min(3).max(150);
const eventDescriptionSchema = z.string().trim().min(10).max(2000);
const eventLocationSchema = z.string().trim().max(200).optional();
const eventCapacitySchema = z.number().int().positive();
const dateSchema = z.string().datetime().or(z.date());

export const createEventSchema = z
  .object({
    title: eventTitleSchema,
    description: eventDescriptionSchema,
    location: eventLocationSchema,
    startTime: dateSchema,
    endTime: dateSchema,
    capacity: eventCapacitySchema,
  })
  .strict()
  .refine(
    (data) => {
      const start = new Date(data.startTime).getTime();
      const end = new Date(data.endTime).getTime();
      return end > start;
    },
    {
      message: 'endTime must be after startTime',
      path: ['endTime'],
    },
  );

export const updateEventSchema = z
  .object({
    title: eventTitleSchema.optional(),
    description: eventDescriptionSchema.optional(),
    location: eventLocationSchema,
    startTime: dateSchema.optional(),
    endTime: dateSchema.optional(),
    capacity: eventCapacitySchema.optional(),
  })
  .strict()
  .refine(
    (data) => {
      if (data.startTime && data.endTime) {
        const start = new Date(data.startTime).getTime();
        const end = new Date(data.endTime).getTime();
        return end > start;
      }
      return true;
    },
    {
      message: 'endTime must be after startTime',
      path: ['endTime'],
    },
  );

export const updateEventStatusSchema = z
  .object({
    status: z.nativeEnum(EventStatus),
  })
  .strict();

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type UpdateEventStatusInput = z.infer<typeof updateEventStatusSchema>;
