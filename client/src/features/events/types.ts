export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';

export type PublicEvent = {
  id: string;
  clubId: string;
  title: string;
  description: string;
  location: string | null;
  startTime: string;
  endTime: string;
  capacity: number;
  status: EventStatus;
  registrationCount: number;
  remainingSlots: number;
  isRegistered?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PublicEventRegistration = {
  eventId: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  registeredAt: string;
};

export type CreateEventInput = {
  title: string;
  description: string;
  location?: string;
  startTime: string;
  endTime: string;
  capacity: number;
};

export type UpdateEventInput = Partial<CreateEventInput>;

export type EventsApiResponse<T> = {
  success: true;
  data: T;
};
