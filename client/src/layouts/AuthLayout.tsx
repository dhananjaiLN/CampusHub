import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/use-auth';

function LoadingState() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-950 px-6 text-slate-100">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 px-6 py-5 text-sm text-slate-400 shadow-2xl shadow-slate-950/40">
        Restoring your session...
      </div>
    </div>
  );
}

export function AuthLayout() {
  const auth = useAuth();

  if (auth.isRestoringSession) {
    return <LoadingState />;
  }

  if (auth.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(8,145,178,0.18),_transparent_32%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-slate-100">
      <Outlet />
    </div>
  );
}
