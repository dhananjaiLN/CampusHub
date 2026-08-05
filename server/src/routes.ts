import { Router } from 'express';
import { API_PREFIX } from './config/constants.js';
import { healthRoutes } from './modules/health/health.routes.js';
import { clubRoutes } from './modules/club/routes.js';
import { userRoutes } from './modules/user/routes.js';

export const routes = Router();

routes.use(`${API_PREFIX}/health`, healthRoutes);
routes.use(`${API_PREFIX}/clubs`, clubRoutes);
routes.use(`${API_PREFIX}/users`, userRoutes);
