import { Link, Navigate, Outlet } from 'react-router-dom';
import { Button } from '@/components/Button';
import { useAuth } from '@/features/auth/use-auth';

export function ProtectedLayout() {
  const auth = useAuth();

  if (auth.isRestoringSession) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-950 px-6 text-slate-100">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 px-6 py-5 text-sm text-slate-400 shadow-2xl shadow-slate-950/40">
          Restoring your session...
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(8,145,178,0.18),_transparent_28%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-slate-100">
      <header className="border-b border-white/5 bg-slate-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 font-bold text-slate-950">
              C
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-50">CampusHub</p>
              <p className="text-xs text-slate-400">Connected student workspace</p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link to="/profile">
              <Button variant="ghost">Profile</Button>
            </Link>
            <button
              type="button"
              onClick={auth.logout}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-200"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
