import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { ClubRepository } from '../club/repository.js';
import { notificationService } from '../notification/routes.js';
import { EventController } from './controller.js';
import { EventRepository } from './repository.js';
import { createEventSchema, updateEventSchema } from './schemas.js';
import { EventService } from './service.js';

const clubRepository = new ClubRepository();
const eventRepository = new EventRepository();
const eventService = new EventService(eventRepository, clubRepository, notificationService);
const eventController = new EventController(eventService);

export const eventRoutes = Router();

// Club-scoped event routes
eventRoutes.get(
  '/clubs/:clubId/events',
  optionalAuthenticate,
  eventController.getAll.bind(eventController),
);

eventRoutes.post(
  '/clubs/:clubId/events',
  authenticate,
  validate(createEventSchema),
  eventController.create.bind(eventController),
);

eventRoutes.get(
  '/clubs/:clubId/events/:eventId',
  optionalAuthenticate,
  eventController.getById.bind(eventController),
);

eventRoutes.patch(
  '/clubs/:clubId/events/:eventId/publish',
  authenticate,
  eventController.publish.bind(eventController),
);

eventRoutes.patch(
  '/clubs/:clubId/events/:eventId/cancel',
  authenticate,
  eventController.cancel.bind(eventController),
);

eventRoutes.patch(
  '/clubs/:clubId/events/:eventId/complete',
  authenticate,
  eventController.complete.bind(eventController),
);

eventRoutes.patch(
  '/clubs/:clubId/events/:eventId',
  authenticate,
  validate(updateEventSchema),
  eventController.update.bind(eventController),
);

eventRoutes.delete(
  '/clubs/:clubId/events/:eventId',
  authenticate,
  eventController.delete.bind(eventController),
);

eventRoutes.get(
  '/clubs/:clubId/events/:eventId/registrations',
  authenticate,
  eventController.getRegistrations.bind(eventController),
);

// Global registration routes
eventRoutes.post(
  '/events/:eventId/register',
  authenticate,
  eventController.register.bind(eventController),
);

eventRoutes.delete(
  '/events/:eventId/register',
  authenticate,
  eventController.unregister.bind(eventController),
);
