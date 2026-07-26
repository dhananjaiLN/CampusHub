import type { CorsOptions } from 'cors';
import { env } from './env.js';

export const corsOptions: CorsOptions = {
  origin: env.NODE_ENV === 'development' ? 'http://localhost:5173' : false,
  credentials: true,
};
