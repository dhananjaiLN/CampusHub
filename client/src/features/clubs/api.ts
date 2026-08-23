import { apiClient } from '@/api/client';
import type { CreateClubInput } from './create-club-schema';
import type { ClubsApiResponse, PublicClub, PublicClubMember } from './types';

function unwrap<T>(response: ClubsApiResponse<T>): T {
  return response.data;
}

export async function getClubs(): Promise<PublicClub[]> {
  const response = await apiClient.get<ClubsApiResponse<PublicClub[]>>('/clubs');

  return unwrap(response.data);
}

export async function getPendingClubs(): Promise<PublicClub[]> {
  const response = await apiClient.get<ClubsApiResponse<PublicClub[]>>('/clubs/pending');

  return unwrap(response.data);
}

export async function approveClub(clubId: string): Promise<PublicClub> {
  const response = await apiClient.patch<ClubsApiResponse<PublicClub>>(`/clubs/${clubId}/approve`);

  return unwrap(response.data);
}

export async function rejectClub(clubId: string, reason?: string): Promise<PublicClub> {
  const response = await apiClient.patch<ClubsApiResponse<PublicClub>>(`/clubs/${clubId}/reject`, {
    rejectionReason: reason,
  });

  return unwrap(response.data);
}

export async function createClub(input: CreateClubInput): Promise<PublicClub> {
  const response = await apiClient.post<ClubsApiResponse<PublicClub>>('/clubs', input);

  return unwrap(response.data);
}

export async function joinClub(clubId: string): Promise<PublicClubMember> {
  const response = await apiClient.post<ClubsApiResponse<PublicClubMember>>(`/clubs/${clubId}/join`);

  return unwrap(response.data);
}

export async function leaveClub(clubId: string): Promise<PublicClubMember> {
  const response = await apiClient.post<ClubsApiResponse<PublicClubMember>>(`/clubs/${clubId}/leave`);

  return unwrap(response.data);
}

export async function getClubMembers(clubId: string): Promise<PublicClubMember[]> {
  const response = await apiClient.get<ClubsApiResponse<PublicClubMember[]>>(`/clubs/${clubId}/members`);

  return unwrap(response.data);
}

export async function removeClubMember(clubId: string, userId: string): Promise<PublicClubMember> {
  const response = await apiClient.delete<ClubsApiResponse<PublicClubMember>>(`/clubs/${clubId}/members/${userId}`);

  return unwrap(response.data);
}

export async function updateClubMemberRole(
  clubId: string,
  userId: string,
  role: 'ADMIN' | 'MEMBER',
): Promise<PublicClubMember> {
  const response = await apiClient.patch<ClubsApiResponse<PublicClubMember>>(
    `/clubs/${clubId}/members/${userId}/role`,
    { role },
  );

  return unwrap(response.data);
}
