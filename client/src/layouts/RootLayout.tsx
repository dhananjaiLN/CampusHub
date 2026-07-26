import { Outlet } from 'react-router-dom';

export function RootLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4">
        <p className="text-sm font-semibold tracking-wide text-slate-400">CampusHub</p>
      </header>
      <main className="px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
