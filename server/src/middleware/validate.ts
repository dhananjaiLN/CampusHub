import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

export function validate<TSchema extends z.ZodTypeAny>(schema: TSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      next(result.error);
      return;
    }

    req.body = result.data;
    next();
  };
}

export function validateQuery<TSchema extends z.ZodTypeAny>(schema: TSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      next(result.error);
      return;
    }

    // Mutate existing req.query object properties to avoid reassigning the read-only req.query getter
    for (const key of Object.keys(req.query)) {
      delete (req.query as any)[key];
    }
    Object.assign(req.query, result.data);
    next();
  };
}
