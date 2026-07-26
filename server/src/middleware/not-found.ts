import type { RequestHandler } from 'express';
import { NotFoundError } from '../errors/NotFoundError.js';

export const notFound: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route not found: ${req.originalUrl}`));
};
