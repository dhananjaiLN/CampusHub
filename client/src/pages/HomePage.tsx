import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/use-auth';

export function HomePage() {
  const auth = useAuth();

  if (auth.isRestoringSession) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-slate-100">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 px-6 py-5 text-sm text-slate-400 shadow-2xl shadow-slate-950/40">
          Restoring your session...
        </div>
      </div>
    );
  }

  return <Navigate to={auth.isAuthenticated ? '/dashboard' : '/login'} replace />;
}
