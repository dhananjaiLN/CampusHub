import { apiClient } from '@/api/client';
import type { CreateClubInput } from './create-club-schema';
import type { ClubsApiResponse, PublicClub } from './types';

function unwrap<T>(response: ClubsApiResponse<T>): T {
  return response.data;
}

export async function getClubs(): Promise<PublicClub[]> {
  const response = await apiClient.get<ClubsApiResponse<PublicClub[]>>('/clubs');

  return unwrap(response.data);
}

export async function createClub(input: CreateClubInput): Promise<PublicClub> {
  const response = await apiClient.post<ClubsApiResponse<PublicClub>>('/clubs', input);

  return unwrap(response.data);
}
