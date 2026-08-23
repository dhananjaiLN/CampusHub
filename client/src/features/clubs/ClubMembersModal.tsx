import { useEffect, useState } from 'react';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconX } from '@/components/Icons';
import { useAuth } from '@/features/auth/use-auth';
import {
  getClubMembers,
  joinClub,
  leaveClub,
  removeClubMember,
  updateClubMemberRole,
} from './api';
import type { PublicClub, PublicClubMember } from './types';

type ClubMembersModalProps = {
  club: PublicClub;
  isOpen: boolean;
  onClose: () => void;
  onMemberCountChange?: () => void;
};

export function ClubMembersModal({
  club,
  isOpen,
  onClose,
  onMemberCountChange,
}: ClubMembersModalProps) {
  const auth = useAuth();
  const [members, setMembers] = useState<PublicClubMember[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const currentUser = auth.user;
  const isOwner = currentUser?.id === club.owner.id;
  const isSystemAdmin = currentUser?.role === 'ADMIN';
  const currentMember = members.find((m) => m.id === currentUser?.id);
  const isClubAdmin = currentMember?.role === 'ADMIN';
  const isMember = !!currentMember;

  const loadMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getClubMembers(club.id);
      setMembers(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load club members.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadMembers();
    }
  }, [isOpen, club.id]);

  if (!isOpen) return null;

  const handleJoin = async () => {
    try {
      setActionLoading('join');
      await joinClub(club.id);
      await loadMembers();
      onMemberCountChange?.();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to join club.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleLeave = async () => {
    try {
      setActionLoading('leave');
      await leaveClub(club.id);
      await loadMembers();
      onMemberCountChange?.();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to leave club.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    try {
      setActionLoading(`remove-${userId}`);
      await removeClubMember(club.id, userId);
      await loadMembers();
      onMemberCountChange?.();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to remove member.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleRole = async (member: PublicClubMember) => {
    const newRole = member.role === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    try {
      setActionLoading(`role-${member.id}`);
      await updateClubMemberRole(club.id, member.id, newRole);
      await loadMembers();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update member role.');
    } finally {
      setActionLoading(null);
    }
  };

  const canManageRoles = isSystemAdmin || isOwner;
  const canRemove = (targetUserId: string) => {
    if (targetUserId === club.owner.id) return false;
    return isSystemAdmin || isOwner || isClubAdmin;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl card-shadow">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF5A5F]">
              Club Community Directory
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
            Active Members: <span className="text-[#161326] font-bold">{members.length}</span>
          </p>
          {currentUser && (
            <div>
              {isMember ? (
                <Button
                  variant="secondary"
                  disabled={actionLoading === 'leave'}
                  onClick={handleLeave}
                >
                  {actionLoading === 'leave' ? 'Leaving...' : 'Leave Club'}
                </Button>
              ) : (
                <Button variant="accent" disabled={actionLoading === 'join'} onClick={handleJoin}>
                  {actionLoading === 'join' ? 'Joining...' : 'Join Club'}
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            <p className="py-8 text-center text-xs font-medium text-slate-500">Loading members...</p>
          ) : members.length === 0 ? (
            <EmptyState title="No Members Listed" description="No active members found for this organization." />
          ) : (
            members.map((member) => {
              const isTargetOwner = member.id === club.owner.id;

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-[#F8F6F0]/40 p-4 transition hover:border-slate-300"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#161326] font-heading font-bold text-white text-sm shadow-sm">
                      {member.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#161326]">{member.name}</span>
                        {isTargetOwner && <Badge variant="owner">Owner</Badge>}
                        <Badge variant={member.role === 'ADMIN' ? 'admin' : 'neutral'}>
                          {member.role}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{member.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {canManageRoles && !isTargetOwner && (
                      <Button
                        disabled={actionLoading === `role-${member.id}`}
                        onClick={() => handleToggleRole(member)}
                        variant="secondary"
                      >
                        {member.role === 'ADMIN' ? 'Demote' : 'Promote'}
                      </Button>
                    )}

                    {canRemove(member.id) && (
                      <Button
                        disabled={actionLoading === `remove-${member.id}`}
                        onClick={() => handleRemoveMember(member.id)}
                        variant="danger"
                      >
                        Remove
                      </Button>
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
    </div>
  );
}
