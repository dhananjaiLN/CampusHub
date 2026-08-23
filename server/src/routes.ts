import { Router } from 'express';
import { API_PREFIX } from './config/constants.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { clubRoutes } from './modules/club/routes.js';
import { userRoutes } from './modules/user/routes.js';
import { eventRoutes } from './modules/event/routes.js';
import { notificationRoutes } from './modules/notification/routes.js';
import { announcementRoutes } from './modules/announcement/routes.js';
import { searchRoutes } from './modules/search/routes.js';

export const routes = Router();

routes.use(`${API_PREFIX}/health`, healthRoutes);
routes.use(`${API_PREFIX}/clubs`, clubRoutes);
routes.use(`${API_PREFIX}/users`, userRoutes);
routes.use(`${API_PREFIX}/notifications`, notificationRoutes);
routes.use(`${API_PREFIX}/search`, searchRoutes);
routes.use(`${API_PREFIX}`, announcementRoutes);
routes.use(`${API_PREFIX}`, eventRoutes);
