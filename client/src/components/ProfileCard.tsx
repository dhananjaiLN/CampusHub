import { Badge } from '@/components/Badge';
import type { PublicUser } from '@/types/auth';

type ProfileCardProps = {
  user: PublicUser;
};

export function ProfileCard({ user }: ProfileCardProps) {
  const initial = user.name.slice(0, 1).toUpperCase();
  const isSystemAdmin = user.role === 'ADMIN';

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 card-shadow animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-200/80">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#161326] font-heading text-3xl font-black text-white shadow-md">
          {initial}
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-heading text-2xl font-bold text-[#161326]">{user.name}</h2>
            <Badge variant={isSystemAdmin ? 'admin' : 'student'}>
              {user.role}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500 font-medium">{user.email}</p>
        </div>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-[#F8F6F0]/60 p-5">
          <dt className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Account Registration Date
          </dt>
          <dd className="mt-1.5 font-heading text-base font-bold text-[#161326]">
            {new Date(user.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-[#F8F6F0]/60 p-5">
          <dt className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Platform Permission Level
          </dt>
          <dd className="mt-1.5 font-heading text-base font-bold text-[#161326]">
            {isSystemAdmin ? 'System Administrator' : 'Student Member'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
