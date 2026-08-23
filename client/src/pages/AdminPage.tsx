import { useEffect, useState } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconCheck, IconX } from '@/components/Icons';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { approveClub, getClubs, getPendingClubs, rejectClub } from '@/features/clubs/api';
import type { PublicClub } from '@/features/clubs/types';

export function AdminPage() {
  const [pendingClubs, setPendingClubs] = useState<PublicClub[]>([]);
  const [allClubs, setAllClubs] = useState<PublicClub[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectingClubId, setRejectingClubId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [pendingData, allData] = await Promise.all([
        getPendingClubs(),
        getClubs(),
      ]);
      setPendingClubs(pendingData);
      setAllClubs(allData);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load admin workspace data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleApprove = async (clubId: string) => {
    try {
      setActionLoading(`approve-${clubId}`);
      await approveClub(clubId);
      await loadAdminData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to approve club.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingClubId) return;
    try {
      setActionLoading(`reject-${rejectingClubId}`);
      await rejectClub(rejectingClubId, rejectionReason.trim() || undefined);
      setRejectingClubId(null);
      setRejectionReason('');
      await loadAdminData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to reject club.');
    } finally {
      setActionLoading(null);
    }
  };

  const approvedCount = allClubs.filter((c) => c.status === 'APPROVED').length;
  const rejectedCount = allClubs.filter((c) => c.status === 'REJECTED').length;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 card-shadow">
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2">
            <Badge variant="admin">System Administration</Badge>
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#161326]">
            Admin Workspace & Approval Queue
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            Manage student organization registration requests, review pending club applications, monitor campus activity, and enforce platform governance.
          </p>

          {/* Admin Metrics Grid */}
          <div className="grid gap-4 sm:grid-cols-3 pt-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800">
                Pending Approvals
              </span>
              <p className="mt-1 font-heading text-2xl font-black text-amber-900">
                {pendingClubs.length}
              </p>
              <p className="text-[11px] text-amber-700 font-medium">Requires admin review</p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-800">
                Active Approved Clubs
              </span>
              <p className="mt-1 font-heading text-2xl font-black text-emerald-900">
                {approvedCount}
              </p>
              <p className="text-[11px] text-emerald-700 font-medium">Published on platform</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F8F6F0]/60 p-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                Total Submissions
              </span>
              <p className="mt-1 font-heading text-2xl font-black text-[#161326]">
                {allClubs.length}
              </p>
              <p className="text-[11px] text-slate-500">{rejectedCount} rejected</p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Pending Approval Queue Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#161326]">Pending Club Applications</h2>
            <p className="text-xs text-slate-500">Review student requests awaiting system approval.</p>
          </div>
          {pendingClubs.length > 0 && (
            <Badge variant="pending">{pendingClubs.length} Pending</Badge>
          )}
        </div>

        {loading ? (
          <LoadingSkeleton count={2} type="row" />
        ) : pendingClubs.length === 0 ? (
          <EmptyState
            title="Queue Clear!"
            description="There are no pending club registration requests requiring review."
          />
        ) : (
          <div className="space-y-4">
            {pendingClubs.map((club) => {
              const requesterInitial = club.owner.name.slice(0, 1).toUpperCase();

              return (
                <div
                  key={club.id}
                  className="relative overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-b from-amber-50/70 via-white to-white p-6 card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                >
                  {/* Full-Height 4px Amber Status Bar */}
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-amber-500" />

                  <div className="space-y-3 flex-1 pl-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="pending">Pending Approval</Badge>
                      <Badge variant="category">{club.category}</Badge>
                    </div>

                    <h3 className="font-heading text-xl font-bold text-[#161326]">{club.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{club.description}</p>

                    {/* Requester Info Row with Avatar Initial Circle */}
                    <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#161326] text-white font-bold text-xs shadow-sm">
                        {requesterInitial}
                      </div>
                      <div className="text-xs">
                        <span className="font-bold text-[#161326]">{club.owner.name}</span>
                        <span className="text-slate-400 mx-1.5">•</span>
                        <span className="text-slate-500">{club.owner.email}</span>
                        <span className="text-slate-400 mx-1.5">•</span>
                        <span className="text-slate-400">{new Date(club.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons: Solid Approve vs Ghost Outline Reject */}
                  <div className="flex items-center gap-3 sm:flex-col sm:items-end shrink-0">
                    <Button
                      disabled={actionLoading === `approve-${club.id}`}
                      onClick={() => handleApprove(club.id)}
                      variant="accent"
                      className="flex items-center gap-1.5 px-5 py-2.5"
                    >
                      <IconCheck size={16} />
                      <span>{actionLoading === `approve-${club.id}` ? 'Approving...' : 'Approve Club'}</span>
                    </Button>

                    <Button
                      disabled={actionLoading === `reject-${club.id}`}
                      onClick={() => setRejectingClubId(club.id)}
                      variant="danger"
                      className="flex items-center gap-1.5 px-4 py-2"
                    >
                      <IconX size={14} />
                      <span>Reject Request</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Reject Modal */}
      {rejectingClubId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 card-shadow">
            <h3 className="font-heading text-lg font-bold text-[#161326]">Reject Club Application</h3>
            <p className="text-xs text-slate-600">
              Provide an optional reason for rejecting this club request. The club applicant will be notified.
            </p>
            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                placeholder="Reason for rejection (e.g. Duplicate organization, missing faculty sponsor)..."
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#161326] placeholder-slate-400 focus:border-rose-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setRejectingClubId(null)}>
                  Cancel
                </Button>
                <Button variant="danger" type="submit">
                  Confirm Rejection
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Platform Clubs Overview */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#161326]">Platform Clubs Oversight</h2>
          <p className="text-xs text-slate-500">All registered student organizations across campus.</p>
        </div>

        {allClubs.length === 0 ? (
          <EmptyState title="No Clubs Registered" description="No clubs exist in the system yet." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allClubs.map((c) => (
              <div
                key={c.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3 card-shadow"
              >
                <div className="flex items-center justify-between">
                  <Badge variant={(c.status ?? 'APPROVED').toLowerCase() as any}>
                    {c.status ?? 'APPROVED'}
                  </Badge>
                  <span className="text-[11px] font-bold text-slate-500">{c.category}</span>
                </div>
                <h4 className="font-heading text-base font-bold text-[#161326]">{c.name}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Lead: {c.owner.name}</span>
                  <span>{c.memberCount} Members</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
