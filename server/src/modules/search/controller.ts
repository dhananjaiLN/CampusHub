import type { NextFunction, Request, Response } from 'express';
import type { AuthUser } from '../club/service.js';
import type { SearchQueryInput } from './schemas.js';
import type { SearchService } from './service.js';

export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  public async search(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.query as unknown as SearchQueryInput;
      const currentUser = req.user ? (req.user as unknown as AuthUser) : undefined;

      const result = await this.searchService.search(input, currentUser);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
