import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { NotificationController } from './controller.js';
import { NotificationRepository } from './repository.js';
import { NotificationService } from './service.js';

export const notificationRepository = new NotificationRepository();
export const notificationService = new NotificationService(notificationRepository);
const notificationController = new NotificationController(notificationService);

export const notificationRoutes = Router();

// All notification routes require authentication
notificationRoutes.use(authenticate);

// List notifications (paginated)
notificationRoutes.get(
  '/',
  notificationController.getNotifications.bind(notificationController),
);

// Get unread count (registered BEFORE /:id parameter route)
notificationRoutes.get(
  '/unread-count',
  notificationController.getUnreadCount.bind(notificationController),
);

// Mark all as read (registered BEFORE /:id parameter route)
notificationRoutes.patch(
  '/read-all',
  notificationController.markAllAsRead.bind(notificationController),
);

// Clear all notifications (registered BEFORE /:id parameter route)
notificationRoutes.delete(
  '/clear-all',
  notificationController.clearAll.bind(notificationController),
);

// Mark single as read
notificationRoutes.patch(
  '/:id/read',
  notificationController.markAsRead.bind(notificationController),
);

// Delete single notification
notificationRoutes.delete(
  '/:id',
  notificationController.delete.bind(notificationController),
);
