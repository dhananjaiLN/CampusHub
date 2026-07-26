import type { Request, Response } from 'express';
import { API_VERSION } from '../../config/constants.js';

export function getHealth(_req: Request, res: Response) {
  res.status(200).json({
    success: true,
    message: 'CampusHub API is running',
    version: API_VERSION,
  });
}
