import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { ClubController } from './controller.js';
import { ClubRepository } from './repository.js';
import { createClubSchema, updateClubSchema } from './schemas.js';
import { ClubService } from './service.js';

const clubRepository = new ClubRepository();
const clubService = new ClubService(clubRepository);
const clubController = new ClubController(clubService);

export const clubRoutes = Router();

clubRoutes.get('/', clubController.getAll.bind(clubController));

clubRoutes.get('/:id', clubController.getById.bind(clubController));

clubRoutes.post(
  '/',
  authenticate,
  validate(createClubSchema),
  clubController.create.bind(clubController),
);

clubRoutes.patch(
  '/:id',
  authenticate,
  validate(updateClubSchema),
  clubController.update.bind(clubController),
);

clubRoutes.delete('/:id', authenticate, clubController.delete.bind(clubController));

clubRoutes.post('/:id/join', authenticate, clubController.join.bind(clubController));

clubRoutes.post('/:id/leave', authenticate, clubController.leave.bind(clubController));
