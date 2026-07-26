import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError.js';

type ErrorResponseBody = {
  success: false;
  message: string;
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error('================ ERROR ================');
  console.error(error);
  console.error('=======================================');
  if (error instanceof AppError) {
    const body: ErrorResponseBody = {
      success: false,
      message: error.message,
    };

    res.status(error.statusCode).json(body);
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
    return;
  }

  const body: ErrorResponseBody = {
    success: false,
    message: 'Internal server error',
  };

  res.status(500).json(body);
};
