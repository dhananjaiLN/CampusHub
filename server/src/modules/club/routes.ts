import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { notificationService } from '../notification/routes.js';
import { ClubController } from './controller.js';
import { ClubRepository } from './repository.js';
import { createClubSchema, updateClubSchema, updateMemberRoleSchema } from './schemas.js';
import { ClubService } from './service.js';

const clubRepository = new ClubRepository();
const clubService = new ClubService(clubRepository, notificationService);
const clubController = new ClubController(clubService);

export const clubRoutes = Router();

clubRoutes.get('/', clubController.getAll.bind(clubController));
clubRoutes.get(
  '/pending',
  authenticate,
  authorize('ADMIN'),
  clubController.getPending.bind(clubController),
);
clubRoutes.get('/:id/members', authenticate, clubController.getMembers.bind(clubController));
clubRoutes.get('/:id', clubController.getById.bind(clubController));

clubRoutes.post(
  '/',
  authenticate,
  validate(createClubSchema),
  clubController.create.bind(clubController),
);

clubRoutes.patch(
  '/:id/approve',
  authenticate,
  authorize('ADMIN'),
  clubController.approve.bind(clubController),
);

clubRoutes.patch(
  '/:id/reject',
  authenticate,
  authorize('ADMIN'),
  clubController.reject.bind(clubController),
);

clubRoutes.patch(
  '/:id/members/:userId/role',
  authenticate,
  validate(updateMemberRoleSchema),
  clubController.updateMemberRole.bind(clubController),
);

clubRoutes.patch(
  '/:id',
  authenticate,
  validate(updateClubSchema),
  clubController.update.bind(clubController),
);

clubRoutes.delete(
  '/:id/members/:userId',
  authenticate,
  clubController.removeMember.bind(clubController),
);
clubRoutes.delete('/:id', authenticate, clubController.delete.bind(clubController));

clubRoutes.post('/:id/join', authenticate, clubController.join.bind(clubController));

clubRoutes.post('/:id/leave', authenticate, clubController.leave.bind(clubController));

