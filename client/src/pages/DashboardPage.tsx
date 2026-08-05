import { Link } from 'react-router-dom';
import { Button } from '@/components/Button';
import { useAuth } from '@/features/auth/use-auth';
import { ClubGrid } from '@/features/clubs/ClubGrid';

export function DashboardPage() {
  const auth = useAuth();

  return (
    <section className="space-y-6">
      <div className="rounded-[28px] border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-400">Dashboard</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
          Welcome, {auth.user?.name ?? 'member'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Your CampusHub account is active. Manage your profile, update your details, or log out
          when you are done.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/profile">
            <Button>View profile</Button>
          </Link>
          <Link to="/clubs/create">
            <Button variant="secondary">Create club</Button>
          </Link>
          <Link to="/profile/edit">
            <Button variant="secondary">Edit profile</Button>
          </Link>
        </div>
      </div>

      <ClubGrid />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
          <p className="text-sm font-medium text-slate-300">Signed in as</p>
          <p className="mt-2 text-lg font-semibold text-slate-50">{auth.user?.email}</p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
          <p className="text-sm font-medium text-slate-300">Session</p>
          <p className="mt-2 text-lg font-semibold text-slate-50">JWT authenticated</p>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
          <p className="text-sm font-medium text-slate-300">Profile status</p>
          <p className="mt-2 text-lg font-semibold text-emerald-400">Active</p>
        </div>
      </div>
    </section>
  );
}
