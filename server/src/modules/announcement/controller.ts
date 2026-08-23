import type { NextFunction, Request, Response } from 'express';
import type { AuthUser } from '../club/service.js';
import type { AnnouncementService } from './service.js';
import type {
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
} from './schemas.js';

export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  public async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const announcement = await this.announcementService.createAnnouncement(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.body as CreateAnnouncementInput,
      );

      res.status(201).json({
        success: true,
        data: announcement,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const announcements = await this.announcementService.getAnnouncements(
        req.user ? (req.user as unknown as AuthUser) : undefined,
        req.params.clubId as string,
      );

      res.status(200).json({
        success: true,
        data: announcements,
      });
    } catch (error) {
      next(error);
    }
  }

  public async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const announcement = await this.announcementService.updateAnnouncement(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.announcementId as string,
        req.body as UpdateAnnouncementInput,
      );

      res.status(200).json({
        success: true,
        data: announcement,
      });
    } catch (error) {
      next(error);
    }
  }

  public async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const announcement = await this.announcementService.deleteAnnouncement(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.announcementId as string,
      );

      res.status(200).json({
        success: true,
        data: announcement,
      });
    } catch (error) {
      next(error);
    }
  }
}
