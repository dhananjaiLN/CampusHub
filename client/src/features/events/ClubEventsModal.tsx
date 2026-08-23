import { useEffect, useState } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconCalendar, IconCheck, IconMapPin, IconPlus, IconUser, IconX } from '@/components/Icons';
import { useAuth } from '@/features/auth/use-auth';
import type { PublicClub } from '@/features/clubs/types';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import {
  cancelEvent,
  completeEvent,
  createEvent,
  getEventRegistrations,
  getEvents,
  publishEvent,
  registerForEvent,
  unregisterFromEvent,
  updateEvent,
} from './api';
import type { CreateEventInput, PublicEvent, PublicEventRegistration } from './types';

type ClubEventsModalProps = {
  club: PublicClub;
  isOpen: boolean;
  onClose: () => void;
};

export function ClubEventsModal({ club, isOpen, onClose }: ClubEventsModalProps) {
  const auth = useAuth();
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [editingEvent, setEditingEvent] = useState<PublicEvent | null>(null);

  // Registrants drawer/modal state
  const [viewingRegistrantsEvent, setViewingRegistrantsEvent] = useState<PublicEvent | null>(null);
  const [registrants, setRegistrants] = useState<PublicEventRegistration[]>([]);
  const [loadingRegistrants, setLoadingRegistrants] = useState<boolean>(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [capacity, setCapacity] = useState('50');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const currentUser = auth.user;
  const isOwner = currentUser?.id === club.owner.id;
  const isSystemAdmin = currentUser?.role === 'ADMIN';
  const canManageEvents = isSystemAdmin || isOwner;

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getEvents(club.id);
      setEvents(data);
    } catch (err: any) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadEvents();
    }
  }, [isOpen, club.id]);

  if (!isOpen) return null;

  const resetForm = () => {
    setShowCreateForm(false);
    setEditingEvent(null);
    setTitle('');
    setDescription('');
    setLocation('');
    setStartTime('');
    setEndTime('');
    setCapacity('50');
    setError(null);
    setFieldErrors({});
  };

  const handleStartEdit = (evt: PublicEvent) => {
    setEditingEvent(evt);
    setTitle(evt.title);
    setDescription(evt.description);
    setLocation(evt.location || '');
    // Format dates for datetime-local input
    setStartTime(new Date(evt.startTime).toISOString().slice(0, 16));
    setEndTime(new Date(evt.endTime).toISOString().slice(0, 16));
    setCapacity(evt.capacity.toString());
    setError(null);
    setFieldErrors({});
    setShowCreateForm(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setActionLoading('save');
      setError(null);
      setFieldErrors({});

      // Client-side pre-validation for description length
      if (description.trim().length < 10) {
        const msg = 'Description must be at least 10 characters.';
        setFieldErrors({ description: msg });
        setError(msg);
        return;
      }

      const input: CreateEventInput = {
        title,
        description,
        location: location.trim() ? location.trim() : undefined,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        capacity: parseInt(capacity, 10),
      };

      if (editingEvent) {
        await updateEvent(club.id, editingEvent.id, input);
      } else {
        await createEvent(club.id, input);
      }

      resetForm();
      await loadEvents();
    } catch (err: any) {
      const responseData = err?.response?.data;
      if (responseData?.errors && Array.isArray(responseData.errors) && responseData.errors.length > 0) {
        const newFieldErrors: Record<string, string> = {};
        const messages: string[] = [];

        for (const item of responseData.errors) {
          const field = item.field || 'general';
          let msg = item.message;
          if (msg.includes('contain at least 10 character')) {
            msg = 'Description must be at least 10 characters.';
          } else if (msg.includes('contain at least')) {
            const match = msg.match(/\d+/);
            const fieldName = field.charAt(0).toUpperCase() + field.slice(1);
            msg = `${fieldName} must be at least ${match ? match[0] : ''} characters.`;
          }
          newFieldErrors[field] = msg;
          messages.push(msg);
        }

        setFieldErrors(newFieldErrors);
        setError(messages.join(' '));
      } else {
        setError(getFriendlyErrorMessage(err));
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handlePublish = async (eventId: string) => {
    try {
      setActionLoading(`publish-${eventId}`);
      await publishEvent(club.id, eventId);
      await loadEvents();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to publish event.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (eventId: string) => {
    try {
      setActionLoading(`cancel-${eventId}`);
      await cancelEvent(club.id, eventId);
      await loadEvents();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to cancel event.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (eventId: string) => {
    try {
      setActionLoading(`complete-${eventId}`);
      await completeEvent(club.id, eventId);
      await loadEvents();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to complete event.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRegister = async (eventId: string) => {
    try {
      setActionLoading(`reg-${eventId}`);
      await registerForEvent(eventId);
      await loadEvents();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to register for event.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnregister = async (eventId: string) => {
    try {
      setActionLoading(`unreg-${eventId}`);
      await unregisterFromEvent(eventId);
      await loadEvents();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to unregister.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewRegistrants = async (evt: PublicEvent) => {
    try {
      setViewingRegistrantsEvent(evt);
      setLoadingRegistrants(true);
      const list = await getEventRegistrations(club.id, evt.id);
      setRegistrants(list);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load registrants list.');
    } finally {
      setLoadingRegistrants(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl card-shadow">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600">
              Campus Events Directory
            </span>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#161326]">{club.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-[#161326] transition"
          >
            <IconX size={18} />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-500">
            Total Events: <span className="text-indigo-600">{events.length}</span>
          </p>
          {canManageEvents && (
            <Button
              variant={showCreateForm ? 'secondary' : 'accent'}
              onClick={() => {
                if (showCreateForm) resetForm();
                else setShowCreateForm(true);
              }}
              className="flex items-center gap-1.5"
            >
              {showCreateForm ? 'Cancel' : (
                <>
                  <IconPlus size={14} />
                  <span>New Event</span>
                </>
              )}
            </Button>
          )}
        </div>

        {showCreateForm && (
          <form onSubmit={handleSaveEvent} className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-[#F8F6F0]/60 p-5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
              {editingEvent ? 'Edit Event Details' : 'Create New Event'}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <input
                  type="text"
                  placeholder="Event Title"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs text-[#161326] placeholder-slate-400 focus:outline-none ${
                    fieldErrors.title ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-[#FF5A5F]'
                  }`}
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.title}</p>
                )}
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Location (e.g. Auditorium B)"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (fieldErrors.location) setFieldErrors((prev) => ({ ...prev, location: '' }));
                  }}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs text-[#161326] placeholder-slate-400 focus:outline-none ${
                    fieldErrors.location ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-[#FF5A5F]'
                  }`}
                />
                {fieldErrors.location && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.location}</p>
                )}
              </div>
            </div>
            <div>
              <textarea
                placeholder="Event Description (at least 10 characters)"
                required
                rows={2}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (fieldErrors.description) setFieldErrors((prev) => ({ ...prev, description: '' }));
                }}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs text-[#161326] placeholder-slate-400 focus:outline-none ${
                  fieldErrors.description ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-[#FF5A5F]'
                }`}
              />
              {fieldErrors.description && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.description}</p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-500">Start Time</label>
                <input
                  type="datetime-local"
                  required
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    if (fieldErrors.startTime) setFieldErrors((prev) => ({ ...prev, startTime: '' }));
                  }}
                  className={`mt-1 w-full rounded-xl border bg-white px-3 py-2 text-xs text-[#161326] focus:outline-none ${
                    fieldErrors.startTime ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-[#FF5A5F]'
                  }`}
                />
                {fieldErrors.startTime && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.startTime}</p>
                )}
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-500">End Time</label>
                <input
                  type="datetime-local"
                  required
                  value={endTime}
                  onChange={(e) => {
                    setEndTime(e.target.value);
                    if (fieldErrors.endTime) setFieldErrors((prev) => ({ ...prev, endTime: '' }));
                  }}
                  className={`mt-1 w-full rounded-xl border bg-white px-3 py-2 text-xs text-[#161326] focus:outline-none ${
                    fieldErrors.endTime ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-[#FF5A5F]'
                  }`}
                />
                {fieldErrors.endTime && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.endTime}</p>
                )}
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-slate-500">Capacity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={capacity}
                  onChange={(e) => {
                    setCapacity(e.target.value);
                    if (fieldErrors.capacity) setFieldErrors((prev) => ({ ...prev, capacity: '' }));
                  }}
                  className={`mt-1 w-full rounded-xl border bg-white px-3 py-2 text-xs text-[#161326] focus:outline-none ${
                    fieldErrors.capacity ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-[#FF5A5F]'
                  }`}
                />
                {fieldErrors.capacity && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{fieldErrors.capacity}</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button disabled={actionLoading === 'save'} type="submit" variant="primary">
                {actionLoading === 'save' ? 'Saving...' : editingEvent ? 'Update Event' : 'Save Draft Event'}
              </Button>
            </div>
          </form>
        )}

        <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1">
          {loading ? (
            <p className="py-8 text-center text-xs font-medium text-slate-500">Loading events...</p>
          ) : events.length === 0 ? (
            <EmptyState title="No Events Scheduled" description="This organization has no upcoming events listed." />
          ) : (
            events.map((evt) => {
              const startDate = new Date(evt.startTime);
              const monthStr = startDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
              const dayStr = startDate.getDate();
              const isRegistered = evt.isRegistered ?? false;

              return (
                <div
                  key={evt.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-[#F8F6F0]/40 p-5 transition hover:border-slate-300"
                >
                  <div className="flex items-start gap-4">
                    {/* Visual Date Badge Tile */}
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 font-heading text-indigo-700">
                      <span className="text-[10px] font-black uppercase tracking-wider">{monthStr}</span>
                      <span className="text-xl font-black text-[#161326]">{dayStr}</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={evt.status.toLowerCase() as any}>{evt.status}</Badge>
                        <span className="text-xs font-bold text-indigo-700">
                          {evt.remainingSlots} slots left ({evt.registrationCount}/{evt.capacity})
                        </span>
                        {isRegistered && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                            <IconCheck size={11} /> Registered
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading text-base font-bold text-[#161326]">{evt.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed max-w-lg">{evt.description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                        <span className="flex items-center gap-1"><IconCalendar size={13} /> {startDate.toLocaleString()}</span>
                        {evt.location && <span className="flex items-center gap-1"><IconMapPin size={13} /> {evt.location}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    {canManageEvents && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="ghost"
                          onClick={() => handleViewRegistrants(evt)}
                          className="text-xs"
                        >
                          <IconUser size={13} /> View Registrants ({evt.registrationCount})
                        </Button>
                        {evt.status === 'DRAFT' && (
                          <>
                            <Button
                              variant="secondary"
                              onClick={() => handleStartEdit(evt)}
                            >
                              Edit
                            </Button>
                            <Button
                              disabled={actionLoading === `publish-${evt.id}`}
                              onClick={() => handlePublish(evt.id)}
                              variant="accent"
                            >
                              Publish
                            </Button>
                          </>
                        )}
                        {evt.status === 'PUBLISHED' && (
                          <>
                            <Button
                              disabled={actionLoading === `complete-${evt.id}`}
                              onClick={() => handleComplete(evt.id)}
                              variant="secondary"
                            >
                              Complete
                            </Button>
                            <Button
                              disabled={actionLoading === `cancel-${evt.id}`}
                              onClick={() => handleCancel(evt.id)}
                              variant="danger"
                            >
                              Cancel
                            </Button>
                          </>
                        )}
                      </div>
                    )}

                    {currentUser && evt.status === 'PUBLISHED' && !canManageEvents && (
                      <div className="flex gap-2">
                        {isRegistered ? (
                          <Button
                            disabled={actionLoading === `unreg-${evt.id}`}
                            onClick={() => handleUnregister(evt.id)}
                            variant="ghost"
                            className="text-rose-600 hover:bg-rose-50"
                          >
                            Cancel Registration
                          </Button>
                        ) : (
                          <Button
                            disabled={actionLoading === `reg-${evt.id}` || evt.remainingSlots === 0}
                            onClick={() => handleRegister(evt.id)}
                            variant="accent"
                          >
                            {evt.remainingSlots === 0 ? 'Event Full' : 'Register'}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      {/* Registrants List Modal */}
      {viewingRegistrantsEvent && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-heading text-lg font-bold text-[#161326]">
                  Registered Attendees
                </h3>
                <p className="text-xs text-slate-500">{viewingRegistrantsEvent.title}</p>
              </div>
              <button
                onClick={() => setViewingRegistrantsEvent(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <IconX size={16} />
              </button>
            </div>

            <div className="mt-4 max-h-60 overflow-y-auto space-y-2">
              {loadingRegistrants ? (
                <p className="text-center py-4 text-xs text-slate-500">Loading registrants...</p>
              ) : registrants.length === 0 ? (
                <p className="text-center py-4 text-xs text-slate-500">No attendees registered yet.</p>
              ) : (
                registrants.map((r) => (
                  <div key={r.user.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                    <div>
                      <p className="font-bold text-[#161326]">{r.user.name}</p>
                      <p className="text-slate-500 text-[11px]">{r.user.email}</p>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {new Date(r.registeredAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <Button variant="secondary" onClick={() => setViewingRegistrantsEvent(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
