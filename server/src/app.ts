import cors from 'cors';
import express from 'express';
import { pinoHttp } from 'pino-http';
import { corsOptions, logger } from './config/index.js';
import { routes } from './routes.js';

export function createApp() {
  const app = express();

  app.use(pinoHttp({ logger }));
  app.use(cors(corsOptions));
  app.use(express.json());

  app.use(routes);

  return app;
}
