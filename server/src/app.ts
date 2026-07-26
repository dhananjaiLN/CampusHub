import cors from 'cors';
import express from 'express';
import { pinoHttp } from 'pino-http';
import { corsOptions, logger } from './config/index.js';
import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import { routes } from './routes.js';

export function createApp() {
  const app = express();

  app.use(pinoHttp({ logger }));
  app.use(cors(corsOptions));
  app.use(express.json());

  app.use(routes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
