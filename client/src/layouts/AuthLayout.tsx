import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/use-auth';

function LoadingState() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#FFFCF8] px-6 text-[#161326]">
      <div className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-8 py-6 text-xs text-slate-600 card-shadow">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#FF5A5F] border-t-transparent" />
        <span>Restoring session...</span>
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
    <div className="relative min-h-screen bg-[#FFFCF8] text-[#161326] overflow-hidden flex items-center justify-center selection:bg-[#FF5A5F]/20 selection:text-[#161326]">
      {/* Background ambient light */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-gradient-to-br from-[#FF5A5F]/10 via-amber-500/5 to-transparent blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-gradient-to-tl from-indigo-500/5 via-sky-500/5 to-transparent blur-3xl" />
      </div>

      <div className="relative z-10 w-full">
        <Outlet />
      </div>
    </div>
  );
}
