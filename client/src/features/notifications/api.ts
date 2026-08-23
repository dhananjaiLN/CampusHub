import { apiClient } from '@/api/client';
import type {
  NotificationsApiResponse,
  PaginatedNotifications,
  PublicNotification,
} from './types';

function unwrap<T>(response: NotificationsApiResponse<T>): T {
  return response.data;
}

export async function getNotifications(
  page = 1,
  limit = 20,
): Promise<PaginatedNotifications> {
  const response = await apiClient.get<NotificationsApiResponse<PaginatedNotifications>>(
    `/notifications?page=${page}&limit=${limit}`,
  );
  return unwrap(response.data);
}

export async function getUnreadCount(): Promise<{ count: number }> {
  const response = await apiClient.get<NotificationsApiResponse<{ count: number }>>(
    '/notifications/unread-count',
  );
  return unwrap(response.data);
}

export async function markAsRead(id: string): Promise<PublicNotification> {
  const response = await apiClient.patch<NotificationsApiResponse<PublicNotification>>(
    `/notifications/${id}/read`,
  );
  return unwrap(response.data);
}

export async function markAllAsRead(): Promise<{ count: number }> {
  const response = await apiClient.patch<NotificationsApiResponse<{ count: number }>>(
    '/notifications/read-all',
  );
  return unwrap(response.data);
}

export async function deleteNotification(id: string): Promise<PublicNotification> {
  const response = await apiClient.delete<NotificationsApiResponse<PublicNotification>>(
    `/notifications/${id}`,
  );
  return unwrap(response.data);
}

export async function clearAllNotifications(): Promise<{ count: number }> {
  const response = await apiClient.delete<NotificationsApiResponse<{ count: number }>>(
    '/notifications/clear-all',
  );
  return unwrap(response.data);
}
