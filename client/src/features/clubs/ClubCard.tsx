import type { PublicClub } from './types';

type ClubCardProps = {
  club: PublicClub;
};

const categoryLabels: Record<PublicClub['category'], string> = {
  TECHNOLOGY: 'Technology',
  SPORTS: 'Sports',
  CULTURAL: 'Cultural',
  MUSIC: 'Music',
  LITERATURE: 'Literature',
  ROBOTICS: 'Robotics',
  PHOTOGRAPHY: 'Photography',
  ENTREPRENEURSHIP: 'Entrepreneurship',
  OTHER: 'Other',
};

function formatMemberCount(memberCount: number): string {
  if (memberCount === 1) {
    return '1 member';
  }

  return `${memberCount} members`;
}

function getClubAccent(name: string): string {
  const palette = [
    'from-cyan-500/30 via-cyan-500/10 to-transparent',
    'from-fuchsia-500/30 via-fuchsia-500/10 to-transparent',
    'from-emerald-500/30 via-emerald-500/10 to-transparent',
    'from-amber-500/30 via-amber-500/10 to-transparent',
  ];

  const index = name.length % palette.length;

  return palette[index] ?? palette[0];
}

export function ClubCard({ club }: ClubCardProps) {
  const initial = club.name.slice(0, 1).toUpperCase();

  return (
    <article className="group overflow-hidden rounded-[28px] border border-slate-800 bg-slate-950/70 shadow-2xl shadow-slate-950/30 transition duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-cyan-950/20">
      <div className="relative h-36 overflow-hidden border-b border-slate-800 bg-slate-900">
        {club.coverImageUrl ? (
          <img
            src={club.coverImageUrl}
            alt={`${club.name} cover`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className={`h-full w-full bg-gradient-to-br ${getClubAccent(club.name)}`} />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

        <div className="absolute bottom-4 left-4 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/90 text-lg font-bold text-slate-50 shadow-lg shadow-slate-950/30 backdrop-blur">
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
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/90">
              {categoryLabels[club.category]}
            </p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-50">{club.name}</h3>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-6">
        <p className="line-clamp-3 text-sm leading-6 text-slate-300">{club.description}</p>

        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-900/70 p-4">
            <dt className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Owner</dt>
            <dd className="mt-2 truncate text-sm font-medium text-slate-100">{club.owner.name}</dd>
            <dd className="truncate text-xs text-slate-500">{club.owner.email}</dd>
          </div>

          <div className="rounded-2xl bg-slate-900/70 p-4">
            <dt className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Members</dt>
            <dd className="mt-2 text-sm font-medium text-slate-100">
              {formatMemberCount(club.memberCount)}
            </dd>
            <dd className="text-xs text-slate-500">
              Updated {new Date(club.updatedAt).toLocaleDateString()}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
