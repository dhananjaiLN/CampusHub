import type { NextFunction, Request, Response } from 'express';
import type { LoginInput, RegisterInput } from './schemas.js';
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
}
