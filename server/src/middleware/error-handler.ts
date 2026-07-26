import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/AppError.js';

type ErrorResponseBody = {
  success: false;
  message: string;
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    const body: ErrorResponseBody = {
      success: false,
      message: error.message,
    };

    res.status(error.statusCode).json(body);
    return;
  }

  const body: ErrorResponseBody = {
    success: false,
    message: 'Internal server error',
  };

  res.status(500).json(body);
};
