import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/UnauthorizedError.js';
import { verifyAccessToken } from '../lib/jwt.js';
import { UserRepository } from '../modules/user/repository.js';

const userRepository = new UserRepository();

function getBearerToken(authorizationHeader: string | undefined): string {
  if (!authorizationHeader) {
    throw new UnauthorizedError('Authentication required');
  }

  if (!authorizationHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Authentication required');
  }

  const token = authorizationHeader.slice('Bearer '.length);

  if (!token || token.includes(' ') || !token.trim()) {
    throw new UnauthorizedError('Authentication required');
  }

  return token;
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = getBearerToken(req.headers.authorization);

    let payload;

    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }

    const user = await userRepository.findById(payload.id);

    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuthenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.headers.authorization || !req.headers.authorization.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = req.headers.authorization.slice('Bearer '.length).trim();
    if (!token || token.includes(' ')) return next();
    const payload = verifyAccessToken(token);
    const user = await userRepository.findById(payload.id);
    if (user) {
      req.user = user;
    }
  } catch {
    // Silent fail for optional auth
  }

  next();
}
