import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { ClubRepository } from '../club/repository.js';
import { notificationService } from '../notification/routes.js';
import { AnnouncementController } from './controller.js';
import { AnnouncementRepository } from './repository.js';
import { createAnnouncementSchema, updateAnnouncementSchema } from './schemas.js';
import { AnnouncementService } from './service.js';

const clubRepository = new ClubRepository();
const announcementRepository = new AnnouncementRepository();
const announcementService = new AnnouncementService(
  announcementRepository,
  clubRepository,
  notificationService,
);
const announcementController = new AnnouncementController(announcementService);

export const announcementRoutes = Router();

announcementRoutes.get(
  '/clubs/:clubId/announcements',
  authenticate,
  announcementController.getAll.bind(announcementController),
);

announcementRoutes.post(
  '/clubs/:clubId/announcements',
  authenticate,
  validate(createAnnouncementSchema),
  announcementController.create.bind(announcementController),
);

announcementRoutes.patch(
  '/clubs/:clubId/announcements/:announcementId',
  authenticate,
  validate(updateAnnouncementSchema),
  announcementController.update.bind(announcementController),
);

announcementRoutes.delete(
  '/clubs/:clubId/announcements/:announcementId',
  authenticate,
  announcementController.delete.bind(announcementController),
);
