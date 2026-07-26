import type { ParamsDictionary, RequestHandler } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import { z, type ZodTypeAny } from 'zod';
import { BadRequestError } from '../errors/BadRequestError.js';

export function validate<
  TSchema extends ZodTypeAny,
  P = ParamsDictionary,
  ResBody = unknown,
  ReqQuery = ParsedQs,
  LocalsObj extends Record<string, unknown> = Record<string, unknown>,
>(schema: TSchema): RequestHandler<P, ResBody, z.infer<TSchema>, ReqQuery, LocalsObj> {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      throw new BadRequestError(result.error.issues[0]?.message ?? 'Request validation failed');
    }

    req.body = result.data;
    next();
  };
}
