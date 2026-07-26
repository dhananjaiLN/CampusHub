import type { NextFunction, Request, Response } from 'express';
import type { RegisterInput } from './schemas.js';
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
}
