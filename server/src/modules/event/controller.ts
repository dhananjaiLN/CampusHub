import type { NextFunction, Request, Response } from 'express';
import type { AuthUser } from '../club/service.js';
import type { EventService } from './service.js';
import type { CreateEventInput, UpdateEventInput } from './schemas.js';

export class EventController {
  constructor(private readonly eventService: EventService) {}

  public async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await this.eventService.createEvent(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.body as CreateEventInput,
      );

      res.status(201).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await this.eventService.getEvents(
        req.user ? (req.user as unknown as AuthUser) : undefined,
        req.params.clubId as string,
      );

      res.status(200).json({
        success: true,
        data: events,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await this.eventService.getEvent(
        req.user ? (req.user as unknown as AuthUser) : undefined,
        req.params.clubId as string,
        req.params.eventId as string,
      );

      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  public async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await this.eventService.updateEvent(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.eventId as string,
        req.body as UpdateEventInput,
      );

      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  public async publish(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await this.eventService.publishEvent(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.eventId as string,
      );

      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  public async cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await this.eventService.cancelEvent(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.eventId as string,
      );

      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  public async complete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await this.eventService.completeEvent(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.eventId as string,
      );

      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  public async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await this.eventService.deleteEvent(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.eventId as string,
      );

      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  }

  public async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const registration = await this.eventService.registerForEvent(
        req.user as unknown as AuthUser,
        req.params.eventId as string,
      );

      res.status(201).json({
        success: true,
        data: registration,
      });
    } catch (error) {
      next(error);
    }
  }

  public async unregister(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const registration = await this.eventService.unregisterFromEvent(
        req.user as unknown as AuthUser,
        req.params.eventId as string,
      );

      res.status(200).json({
        success: true,
        data: registration,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getRegistrations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const registrations = await this.eventService.getEventRegistrations(
        req.user as unknown as AuthUser,
        req.params.clubId as string,
        req.params.eventId as string,
      );

      res.status(200).json({
        success: true,
        data: registrations,
      });
    } catch (error) {
      next(error);
    }
  }
}
