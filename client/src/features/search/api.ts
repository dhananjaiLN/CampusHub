import { apiClient } from '@/api/client';
import type {
  PaginatedSearchResponse,
  PublicSearchResultAnnouncement,
  PublicSearchResultClub,
  PublicSearchResultEvent,
  SearchAllResponse,
  SearchParams,
} from './types';

let currentAbortController: AbortController | null = null;

export async function searchGlobal(
  params: SearchParams,
): Promise<
  | SearchAllResponse
  | PaginatedSearchResponse<PublicSearchResultClub>
  | PaginatedSearchResponse<PublicSearchResultEvent>
  | PaginatedSearchResponse<PublicSearchResultAnnouncement>
> {
  if (currentAbortController) {
    currentAbortController.abort();
  }
  currentAbortController = new AbortController();

  const response = await apiClient.get('/search', {
    params,
    signal: currentAbortController.signal,
  });

  return response.data;
}
