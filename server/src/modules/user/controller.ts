import type { NextFunction, Request, Response } from 'express';
import type { LoginInput, RegisterInput, UpdateProfileInput } from './schemas.js';
import { toPublicUser } from './dto.js';
import { UserService } from './service.js';

export class UserController {
  constructor(private readonly userService: UserService) {}

  public async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await this.userService.register(req.body as RegisterInput);

      res.status(201).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  public async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await this.userService.login(req.body as LoginInput);

      res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  public async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(200).json({
        success: true,
        data: toPublicUser(req.user),
      });
    } catch (error) {
      next(error);
    }
  }

  public async updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await this.userService.updateProfile(
        req.user.id,
        req.body as UpdateProfileInput,
      );

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
}
