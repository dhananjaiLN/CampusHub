import type { NextFunction, Request, Response } from 'express';
import type { CreateClubInput, UpdateClubInput, UpdateMemberRoleInput } from './schemas.js';
import type { AuthUser } from './service.js';
import { ClubService } from './service.js';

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
      const club = await this.clubService.getClub(
        req.params.id as string,
        req.user ? (req.user as unknown as AuthUser) : undefined,
      );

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
        req.user as unknown as AuthUser,
        req.params.id as string,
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
      const club = await this.clubService.deleteClub(
        req.user as unknown as AuthUser,
        req.params.id as string,
      );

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
      const member = await this.clubService.joinClub(req.user.id, req.params.id as string);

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
      const member = await this.clubService.leaveClub(req.user.id, req.params.id as string);

      res.status(200).json({
        success: true,
        data: member,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getPending(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const clubs = await this.clubService.getPendingClubs(req.user as unknown as AuthUser);

      res.status(200).json({
        success: true,
        data: clubs,
      });
    } catch (error) {
      next(error);
    }
  }

  public async approve(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const club = await this.clubService.approveClub(
        req.user as unknown as AuthUser,
        req.params.id as string,
      );

      res.status(200).json({
        success: true,
        data: club,
      });
    } catch (error) {
      next(error);
    }
  }

  public async reject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const club = await this.clubService.rejectClub(
        req.user as unknown as AuthUser,
        req.params.id as string,
      );

      res.status(200).json({
        success: true,
        data: club,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getMembers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const members = await this.clubService.getClubMembers(
        req.user as unknown as AuthUser,
        req.params.id as string,
      );

      res.status(200).json({
        success: true,
        data: members,
      });
    } catch (error) {
      next(error);
    }
  }

  public async removeMember(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const member = await this.clubService.removeClubMember(
        req.user as unknown as AuthUser,
        req.params.id as string,
        req.params.userId as string,
      );

      res.status(200).json({
        success: true,
        data: member,
      });
    } catch (error) {
      next(error);
    }
  }

  public async updateMemberRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { role } = req.body as UpdateMemberRoleInput;
      const member = await this.clubService.updateClubMemberRole(
        req.user as unknown as AuthUser,
        req.params.id as string,
        req.params.userId as string,
        role,
      );

      res.status(200).json({
        success: true,
        data: member,
      });
    } catch (error) {
      next(error);
    }
  }
}


