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
