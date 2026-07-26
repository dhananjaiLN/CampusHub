import { Router } from 'express';
import { API_PREFIX } from './config/constants.js';
import { healthRoutes } from './modules/health/health.routes.js';

export const routes = Router();

routes.use(`${API_PREFIX}/health`, healthRoutes);
