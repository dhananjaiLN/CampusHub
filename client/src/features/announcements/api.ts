import { apiClient } from '@/api/client';
import type {
  AnnouncementsApiResponse,
  CreateAnnouncementInput,
  PublicAnnouncement,
  UpdateAnnouncementInput,
} from './types';

function unwrap<T>(response: AnnouncementsApiResponse<T>): T {
  return response.data;
}

export async function getAnnouncements(clubId: string): Promise<PublicAnnouncement[]> {
  const response = await apiClient.get<AnnouncementsApiResponse<PublicAnnouncement[]>>(
    `/clubs/${clubId}/announcements`,
  );
  return unwrap(response.data);
}

export async function createAnnouncement(
  clubId: string,
  input: CreateAnnouncementInput,
): Promise<PublicAnnouncement> {
  const response = await apiClient.post<AnnouncementsApiResponse<PublicAnnouncement>>(
    `/clubs/${clubId}/announcements`,
    input,
  );
  return unwrap(response.data);
}

export async function updateAnnouncement(
  clubId: string,
  announcementId: string,
  input: UpdateAnnouncementInput,
): Promise<PublicAnnouncement> {
  const response = await apiClient.patch<AnnouncementsApiResponse<PublicAnnouncement>>(
    `/clubs/${clubId}/announcements/${announcementId}`,
    input,
  );
  return unwrap(response.data);
}

export async function deleteAnnouncement(
  clubId: string,
  announcementId: string,
): Promise<PublicAnnouncement> {
  const response = await apiClient.delete<AnnouncementsApiResponse<PublicAnnouncement>>(
    `/clubs/${clubId}/announcements/${announcementId}`,
  );
  return unwrap(response.data);
}
