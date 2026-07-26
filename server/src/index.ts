import { createApp } from './app.js';
import { env, logger } from './config/index.js';

const app = createApp();

app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'CampusHub API server started');
});
