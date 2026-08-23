import { apiClient } from '@/api/client';
import type {
  CreateEventInput,
  EventsApiResponse,
  PublicEvent,
  PublicEventRegistration,
  UpdateEventInput,
} from './types';

function unwrap<T>(response: EventsApiResponse<T>): T {
  return response.data;
}

export async function getEvents(clubId: string): Promise<PublicEvent[]> {
  const response = await apiClient.get<EventsApiResponse<PublicEvent[]>>(
    `/clubs/${clubId}/events`,
  );
  return unwrap(response.data);
}

export async function createEvent(
  clubId: string,
  input: CreateEventInput,
): Promise<PublicEvent> {
  const response = await apiClient.post<EventsApiResponse<PublicEvent>>(
    `/clubs/${clubId}/events`,
    input,
  );
  return unwrap(response.data);
}

export async function updateEvent(
  clubId: string,
  eventId: string,
  input: UpdateEventInput,
): Promise<PublicEvent> {
  const response = await apiClient.patch<EventsApiResponse<PublicEvent>>(
    `/clubs/${clubId}/events/${eventId}`,
    input,
  );
  return unwrap(response.data);
}

export async function publishEvent(
  clubId: string,
  eventId: string,
): Promise<PublicEvent> {
  const response = await apiClient.patch<EventsApiResponse<PublicEvent>>(
    `/clubs/${clubId}/events/${eventId}/publish`,
  );
  return unwrap(response.data);
}

export async function cancelEvent(
  clubId: string,
  eventId: string,
): Promise<PublicEvent> {
  const response = await apiClient.patch<EventsApiResponse<PublicEvent>>(
    `/clubs/${clubId}/events/${eventId}/cancel`,
  );
  return unwrap(response.data);
}

export async function completeEvent(
  clubId: string,
  eventId: string,
): Promise<PublicEvent> {
  const response = await apiClient.patch<EventsApiResponse<PublicEvent>>(
    `/clubs/${clubId}/events/${eventId}/complete`,
  );
  return unwrap(response.data);
}

export async function getEventRegistrations(
  clubId: string,
  eventId: string,
): Promise<PublicEventRegistration[]> {
  const response = await apiClient.get<EventsApiResponse<PublicEventRegistration[]>>(
    `/clubs/${clubId}/events/${eventId}/registrations`,
  );
  return unwrap(response.data);
}

export async function registerForEvent(
  eventId: string,
): Promise<PublicEventRegistration> {
  const response = await apiClient.post<EventsApiResponse<PublicEventRegistration>>(
    `/events/${eventId}/register`,
  );
  return unwrap(response.data);
}

export async function unregisterFromEvent(
  eventId: string,
): Promise<PublicEventRegistration> {
  const response = await apiClient.delete<EventsApiResponse<PublicEventRegistration>>(
    `/events/${eventId}/register`,
  );
  return unwrap(response.data);
}
