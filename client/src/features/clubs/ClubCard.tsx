import { useState, type ReactNode } from 'react';
import {
  IconCode,
  IconTrophy,
  IconTheater,
  IconMusic,
  IconBook,
  IconCpu,
  IconCamera,
  IconRocket,
  IconSparkles,
  IconUser,
  IconEvent,
  IconNews,
} from '@/components/Icons';
import { ClubAnnouncementsModal } from '@/features/announcements/ClubAnnouncementsModal';
import { ClubEventsModal } from '@/features/events/ClubEventsModal';
import { ClubMembersModal } from './ClubMembersModal';
import type { PublicClub } from './types';

type ClubCardProps = {
  club: PublicClub;
};

const categoryConfig: Record<
  PublicClub['category'],
  { label: string; topBorder: string; badgeClass: string; icon: ReactNode }
> = {
  TECHNOLOGY: {
    label: 'Technology',
    topBorder: 'border-t-4 border-indigo-500',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: <IconCode size={14} />,
  },
  SPORTS: {
    label: 'Sports',
    topBorder: 'border-t-4 border-orange-500',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: <IconTrophy size={14} />,
  },
  CULTURAL: {
    label: 'Cultural',
    topBorder: 'border-t-4 border-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <IconTheater size={14} />,
  },
  MUSIC: {
    label: 'Music',
    topBorder: 'border-t-4 border-pink-500',
    badgeClass: 'bg-pink-50 text-pink-700 border-pink-200',
    icon: <IconMusic size={14} />,
  },
  LITERATURE: {
    label: 'Literature',
    topBorder: 'border-t-4 border-sky-500',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: <IconBook size={14} />,
  },
  ROBOTICS: {
    label: 'Robotics',
    topBorder: 'border-t-4 border-cyan-500',
    badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    icon: <IconCpu size={14} />,
  },
  PHOTOGRAPHY: {
    label: 'Photography',
    topBorder: 'border-t-4 border-amber-500',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: <IconCamera size={14} />,
  },
  ENTREPRENEURSHIP: {
    label: 'Entrepreneurship',
    topBorder: 'border-t-4 border-rose-500',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: <IconRocket size={14} />,
  },
  OTHER: {
    label: 'Other',
    topBorder: 'border-t-4 border-slate-400',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: <IconSparkles size={14} />,
  },
};

function formatMemberCount(memberCount: number): string {
  return memberCount === 1 ? '1 Member' : `${memberCount} Members`;
}

export function ClubCard({ club }: ClubCardProps) {
  const [isMembersModalOpen, setIsMembersModalOpen] = useState<boolean>(false);
  const [isEventsModalOpen, setIsEventsModalOpen] = useState<boolean>(false);
  const [isAnnouncementsModalOpen, setIsAnnouncementsModalOpen] = useState<boolean>(false);
  const [currentMemberCount, setCurrentMemberCount] = useState<number>(club.memberCount);

  const category = categoryConfig[club.category] ?? categoryConfig.OTHER;
  const initial = club.name.slice(0, 1).toUpperCase();

  return (
    <>
      <article
        className={`group relative rounded-3xl border border-slate-200 bg-white card-shadow card-shadow-hover flex flex-col justify-between overflow-hidden p-6 space-y-5 ${category.topBorder}`}
      >
        {/* Header Row with Logo/Avatar & Category Chip */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-[#F8F6F0] font-heading text-xl font-bold text-[#161326] shadow-sm">
              {club.logoUrl ? (
                <img
                  src={club.logoUrl}
                  alt={`${club.name} logo`}
                  className="h-full w-full rounded-2xl object-cover"
                />
              ) : (
                initial
              )}
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-[#161326] group-hover:text-[#FF5A5F] transition-colors leading-tight">
                {club.name}
              </h3>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${category.badgeClass}`}
          >
            {category.icon}
            {category.label}
          </span>
        </div>

        {/* Description Body */}
        <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 min-h-[36px]">
          {club.description}
        </p>

        {/* Info Metadata Strip */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200/80 bg-[#F8F6F0]/60 p-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Lead / Owner
            </p>
            <p className="mt-0.5 truncate text-xs font-bold text-[#161326]">
              {club.owner.name}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Community
            </p>
            <p className="mt-0.5 text-xs font-bold text-amber-800">
              {formatMemberCount(currentMemberCount)}
            </p>
          </div>
        </div>

        {/* Action Toolbar with SVG Icons */}
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100">
          <button
            onClick={() => setIsMembersModalOpen(true)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-700 transition duration-200 hover:border-slate-300 hover:bg-slate-100"
          >
            <IconUser size={13} /> Members
          </button>
          <button
            onClick={() => setIsEventsModalOpen(true)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 py-2 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 transition duration-200 hover:bg-indigo-100"
          >
            <IconEvent size={13} /> Events
          </button>
          <button
            onClick={() => setIsAnnouncementsModalOpen(true)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/60 py-2 text-[10px] font-extrabold uppercase tracking-wider text-amber-800 transition duration-200 hover:bg-amber-100"
          >
            <IconNews size={13} /> News
          </button>
        </div>
      </article>

      {/* Modals */}
      <ClubMembersModal
        club={club}
        isOpen={isMembersModalOpen}
        onClose={() => setIsMembersModalOpen(false)}
        onMemberCountChange={() => setCurrentMemberCount((prev) => prev)}
      />

      <ClubEventsModal
        club={club}
        isOpen={isEventsModalOpen}
        onClose={() => setIsEventsModalOpen(false)}
      />

      <ClubAnnouncementsModal
        club={club}
        isOpen={isAnnouncementsModalOpen}
        onClose={() => setIsAnnouncementsModalOpen(false)}
      />
    </>
  );
}
