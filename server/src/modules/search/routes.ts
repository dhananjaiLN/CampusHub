import { Router } from 'express';
import { optionalAuthenticate } from '../../middleware/authenticate.js';
import { validateQuery } from '../../middleware/validate.js';
import { SearchController } from './controller.js';
import { SearchRepository } from './repository.js';
import { searchQuerySchema } from './schemas.js';
import { SearchService } from './service.js';

const searchRepository = new SearchRepository();
const searchService = new SearchService(searchRepository);
const searchController = new SearchController(searchService);

export const searchRoutes = Router();

searchRoutes.get(
  '/',
  optionalAuthenticate,
  validateQuery(searchQuerySchema),
  searchController.search.bind(searchController),
);
