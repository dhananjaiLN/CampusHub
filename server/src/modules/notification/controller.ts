import type { NextFunction, Request, Response } from 'express';
import type { AuthUser } from '../club/service.js';
import type { NotificationService } from './service.js';

export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  public async getNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as unknown as AuthUser;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

      const result = await this.notificationService.getUserNotifications(user.id, page, limit);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getUnreadCount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as unknown as AuthUser;
      const count = await this.notificationService.getUnreadCount(user.id);

      res.status(200).json({
        success: true,
        data: { count },
      });
    } catch (error) {
      next(error);
    }
  }

  public async markAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as unknown as AuthUser;
      const notification = await this.notificationService.markAsRead(
        user.id,
        req.params.id as string,
      );

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  }

  public async markAllAsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as unknown as AuthUser;
      const result = await this.notificationService.markAllAsRead(user.id);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as unknown as AuthUser;
      const notification = await this.notificationService.deleteNotification(
        user.id,
        req.params.id as string,
      );

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  }

  public async clearAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user as unknown as AuthUser;
      const result = await this.notificationService.clearAllNotifications(user.id);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
