import type { NextFunction, RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';

export function asyncHandler<
  P = ParamsDictionary,
  ResBody = unknown,
  ReqBody = unknown,
  ReqQuery = ParsedQs,
  LocalsObj extends Record<string, unknown> = Record<string, unknown>,
>(
  handler: RequestHandler<P, ResBody, ReqBody, ReqQuery, LocalsObj>,
): RequestHandler<P, ResBody, ReqBody, ReqQuery, LocalsObj> {
  return (req, res, next: NextFunction) => {
    void Promise.resolve(handler(req, res, next)).catch(next);
  };
}
