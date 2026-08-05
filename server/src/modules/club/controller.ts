import type { NextFunction, Request, Response } from 'express';
import type { CreateClubInput, UpdateClubInput } from './schemas.js';
import { ClubService } from './service.js';

function getRouteId(param: string | string[]): string {
  if (Array.isArray(param)) {
    return param[0] ?? '';
  }

  return param;
}

export class ClubController {
  constructor(private readonly clubService: ClubService) {}

  public async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const club = await this.clubService.createClub(req.user.id, req.body as CreateClubInput);

      res.status(201).json({
        success: true,
        data: club,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const club = await this.clubService.getClub(getRouteId(req.params.id));

      res.status(200).json({
        success: true,
        data: club,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const clubs = await this.clubService.getClubs();

      res.status(200).json({
        success: true,
        data: clubs,
      });
    } catch (error) {
      next(error);
    }
  }

  public async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const club = await this.clubService.updateClub(
        req.user.id,
        getRouteId(req.params.id),
        req.body as UpdateClubInput,
      );

      res.status(200).json({
        success: true,
        data: club,
      });
    } catch (error) {
      next(error);
    }
  }

  public async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const club = await this.clubService.deleteClub(req.user.id, getRouteId(req.params.id));

      res.status(200).json({
        success: true,
        data: club,
      });
    } catch (error) {
      next(error);
    }
  }

  public async join(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const member = await this.clubService.joinClub(req.user.id, getRouteId(req.params.id));

      res.status(200).json({
        success: true,
        data: member,
      });
    } catch (error) {
      next(error);
    }
  }

  public async leave(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const member = await this.clubService.leaveClub(req.user.id, getRouteId(req.params.id));

      res.status(200).json({
        success: true,
        data: member,
      });
    } catch (error) {
      next(error);
    }
  }
}
