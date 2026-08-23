import { useEffect, useState } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconPlus, IconX } from '@/components/Icons';
import { useAuth } from '@/features/auth/use-auth';
import type { PublicClub } from '@/features/clubs/types';
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
} from './api';
import type { PublicAnnouncement } from './types';

type ClubAnnouncementsModalProps = {
  club: PublicClub;
  isOpen: boolean;
  onClose: () => void;
};

export function ClubAnnouncementsModal({
  club,
  isOpen,
  onClose,
}: ClubAnnouncementsModalProps) {
  const auth = useAuth();
  const [announcements, setAnnouncements] = useState<PublicAnnouncement[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const currentUser = auth.user;
  const isOwner = currentUser?.id === club.owner.id;
  const isSystemAdmin = currentUser?.role === 'ADMIN';
  const canManage = isSystemAdmin || isOwner;

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAnnouncements(club.id);
      setAnnouncements(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadAnnouncements();
    }
  }, [isOpen, club.id]);

  if (!isOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setActionLoading('create');
      setError(null);
      await createAnnouncement(club.id, { title, content });
      setShowCreateForm(false);
      setTitle('');
      setContent('');
      await loadAnnouncements();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create announcement.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      setActionLoading(`archive-${id}`);
      await deleteAnnouncement(club.id, id);
      await loadAnnouncements();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to archive announcement.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl card-shadow">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
              Campus Bulletin Feed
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
            Announcements: <span className="text-amber-700">{announcements.length}</span>
          </p>
          {canManage && (
            <Button
              variant={showCreateForm ? 'secondary' : 'accent'}
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="flex items-center gap-1.5"
            >
              {showCreateForm ? 'Cancel' : (
                <>
                  <IconPlus size={14} />
                  <span>Post Announcement</span>
                </>
              )}
            </Button>
          )}
        </div>

        {showCreateForm && (
          <form onSubmit={handleCreate} className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-[#F8F6F0]/60 p-5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-800">New Announcement</h3>
            <input
              type="text"
              placeholder="Announcement Title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#161326] placeholder-slate-400 focus:border-[#FF5A5F] focus:outline-none"
            />
            <textarea
              placeholder="Announcement Details & Message..."
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#161326] placeholder-slate-400 focus:border-[#FF5A5F] focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-1">
              <Button disabled={actionLoading === 'create'} type="submit" variant="primary">
                {actionLoading === 'create' ? 'Posting...' : 'Post Announcement'}
              </Button>
            </div>
          </form>
        )}

        <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1">
          {loading ? (
            <p className="py-8 text-center text-xs font-medium text-slate-500">Loading announcements...</p>
          ) : announcements.length === 0 ? (
            <EmptyState title="No Announcements Posted" description="No bulletins have been posted for this organization yet." />
          ) : (
            announcements.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-[#F8F6F0]/40 p-5 transition space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-[#161326]">{item.title}</h3>
                      {item.status === 'ARCHIVED' && (
                        <Badge variant="draft">ARCHIVED</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-slate-500">
                      By <span className="text-[#161326] font-bold">{item.author.name}</span> •{' '}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {canManage && item.status !== 'ARCHIVED' && (
                    <Button
                      disabled={actionLoading === `archive-${item.id}`}
                      onClick={() => handleArchive(item.id)}
                      variant="danger"
                    >
                      Archive
                    </Button>
                  )}
                </div>

                <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {item.content}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
