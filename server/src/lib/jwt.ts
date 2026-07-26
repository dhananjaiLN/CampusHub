import jwt, { type JwtPayload as JsonWebTokenPayload } from 'jsonwebtoken';

export type JwtPayload = {
  id: string;
  email: string;
};

const ACCESS_TOKEN_EXPIRES_IN = '15m';

function getJwtSecret(): string {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error('JWT_SECRET is missing');
  }

  return jwtSecret;
}

function isJwtPayload(value: unknown): value is JsonWebTokenPayload & JwtPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Record<string, unknown>;

  return typeof payload.id === 'string' && typeof payload.email === 'string';
}

export function generateAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });
}

export function verifyAccessToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
  });

  if (!isJwtPayload(decoded)) {
    throw new Error('Invalid token payload');
  }

  return {
    id: decoded.id,
    email: decoded.email,
  };
}
