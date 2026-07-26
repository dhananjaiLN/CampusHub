import type { PublicUser } from '@/types/auth';

type ProfileCardProps = {
  user: PublicUser;
};

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-lg font-bold text-slate-950">
          {user.name.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-50">{user.name}</h2>
          <p className="text-sm text-slate-400">{user.email}</p>
        </div>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-950/60 p-4">
          <dt className="text-xs uppercase tracking-wide text-slate-500">Member since</dt>
          <dd className="mt-2 text-sm text-slate-200">
            {new Date(user.createdAt).toLocaleDateString()}
          </dd>
        </div>
        <div className="rounded-2xl bg-slate-950/60 p-4">
          <dt className="text-xs uppercase tracking-wide text-slate-500">Last updated</dt>
          <dd className="mt-2 text-sm text-slate-200">
            {new Date(user.updatedAt).toLocaleDateString()}
          </dd>
        </div>
      </dl>
    </div>
  );
}
