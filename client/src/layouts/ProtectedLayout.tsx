import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { IconChevron, IconUser, IconEdit, IconPlus, IconLogout, IconArrowRight, IconSearch } from '@/components/Icons';
import { useAuth } from '@/features/auth/use-auth';
import { NotificationBell } from '@/features/notifications/NotificationBell';

export function ProtectedLayout() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [headerSearchTerm, setHeaderSearchTerm] = useState('');
  const profileRef = useRef<HTMLDivElement>(null);

  const isSystemAdmin = auth.user?.role === 'ADMIN';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (auth.isRestoringSession) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FFFCF8] px-6 text-[#161326]">
        <div className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-8 py-6 text-xs text-slate-600 card-shadow">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#FF5A5F] border-t-transparent" />
          <span>Restoring your CampusHub session...</span>
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const userInitial = auth.user?.name ? auth.user.name[0].toUpperCase() : 'U';

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await auth.logout();
    navigate('/login');
  };

  const handleHeaderSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (headerSearchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(headerSearchTerm.trim())}`);
      setHeaderSearchTerm('');
    } else {
      navigate('/search');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-[#161326] flex flex-col selection:bg-[#FF5A5F]/20 selection:text-[#161326]">
      {/* Header Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#FFFCF8]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Brand Mark & Role-Aware Nav Links */}
          <div className="flex items-center gap-8">
            <Link to={isSystemAdmin ? '/admin' : '/dashboard'} className="group flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#161326] via-[#282240] to-indigo-950 font-heading text-lg font-black text-white shadow-md transition-transform duration-300 group-hover:scale-105">
                C
              </div>
              <div>
                <span className="font-heading text-base font-bold tracking-tight text-[#161326] flex items-center gap-2">
                  CampusHub
                  <Badge variant={isSystemAdmin ? 'admin' : 'student'}>
                    {isSystemAdmin ? 'ADMIN' : 'COMMUNITY'}
                  </Badge>
                </span>
                <p className="text-[10px] font-medium text-slate-500">Campus Network & Platform</p>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 pl-4 border-l border-slate-200">
              {isSystemAdmin ? (
                <>
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `relative py-2 text-xs font-bold transition-all ${
                        isActive
                          ? 'text-[#161326] font-extrabold border-b-2 border-[#FF5A5F]'
                          : 'text-slate-600 hover:text-[#161326]'
                      }`
                    }
                  >
                    Admin Workspace
                  </NavLink>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      `relative py-2 text-xs font-bold transition-all ${
                        isActive
                          ? 'text-[#161326] font-extrabold border-b-2 border-[#FF5A5F]'
                          : 'text-slate-600 hover:text-[#161326]'
                      }`
                    }
                  >
                    Clubs Directory
                  </NavLink>
                  <NavLink
                    to="/search"
                    className={({ isActive }) =>
                      `relative py-2 text-xs font-bold transition-all ${
                        isActive
                          ? 'text-[#161326] font-extrabold border-b-2 border-[#FF5A5F]'
                          : 'text-slate-600 hover:text-[#161326]'
                      }`
                    }
                  >
                    Global Search
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      `relative py-2 text-xs font-bold transition-all ${
                        isActive
                          ? 'text-[#161326] font-extrabold border-b-2 border-[#FF5A5F]'
                          : 'text-slate-600 hover:text-[#161326]'
                      }`
                    }
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    to="/search"
                    className={({ isActive }) =>
                      `relative py-2 text-xs font-bold transition-all ${
                        isActive
                          ? 'text-[#161326] font-extrabold border-b-2 border-[#FF5A5F]'
                          : 'text-slate-600 hover:text-[#161326]'
                      }`
                    }
                  >
                    Global Search
                  </NavLink>
                </>
              )}
            </nav>
          </div>

          {/* Right Toolbar & Global Header Search Input */}
          <div className="flex items-center gap-3">
            {/* Header Mini Search Input */}
            <form onSubmit={handleHeaderSearchSubmit} className="hidden lg:flex items-center relative w-56">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <IconSearch size={14} />
              </div>
              <input
                type="text"
                placeholder="Search campus..."
                value={headerSearchTerm}
                onChange={(e) => setHeaderSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-[#161326] placeholder:text-slate-400 focus:border-[#FF5A5F] focus:outline-none shadow-sm transition"
              />
            </form>

            <NotificationBell />

            {/* Account Menu Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-1.5 pr-3 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none shadow-sm"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#161326] to-[#282240] font-heading text-xs font-bold text-white shadow-sm">
                  {userInitial}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-[#161326] leading-none">
                    {auth.user?.name ?? 'User'}
                  </p>
                </div>
                <IconChevron size={14} className="text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-3 w-64 rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl z-50 animate-fadeIn space-y-3 card-shadow">
                  <div className="border-b border-slate-200/80 pb-3">
                    <p className="font-heading text-sm font-bold text-[#161326]">{auth.user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{auth.user?.email}</p>
                    <div className="mt-2">
                      <Badge variant={isSystemAdmin ? 'admin' : 'student'}>
                        {isSystemAdmin ? 'System Administrator' : 'Student Member'}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Link
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-[#161326] transition"
                    >
                      <IconUser size={14} /> My Profile
                    </Link>
                    <Link
                      to="/profile/edit"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-[#161326] transition"
                    >
                      <IconEdit size={14} /> Edit Profile Details
                    </Link>
                    {!isSystemAdmin && (
                      <Link
                        to="/clubs/create"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#FF5A5F] hover:bg-[#FF5A5F]/10 transition"
                      >
                        <IconPlus size={14} /> Request New Club
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-slate-200/80 pt-2">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
                    >
                      <IconLogout size={14} /> Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="md:hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              {mobileNavOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-b border-slate-200 bg-[#FFFCF8] px-4 py-3 space-y-2 animate-fadeIn">
            <Link
              to="/search"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-xl px-3 py-2 text-xs font-bold text-[#FF5A5F] hover:bg-slate-100"
            >
              🔍 Global Search
            </Link>
            {isSystemAdmin ? (
              <>
                <Link
                  to="/admin"
                  onClick={() => setMobileNavOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-bold text-[#FF5A5F] hover:bg-slate-100"
                >
                  Admin Workspace
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileNavOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Clubs Directory
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileNavOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Dashboard
                </Link>
                <Link
                  to="/clubs/create"
                  onClick={() => setMobileNavOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-bold text-[#FF5A5F] hover:bg-slate-100"
                >
                  + Request New Club
                </Link>
              </>
            )}
            <Link
              to="/profile"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              My Profile
            </Link>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
        <Outlet />

        {/* Pre-Footer CTA Band with Radial Glow Bloom & Dot Grid Texture */}
        <section className="relative overflow-hidden rounded-3xl radial-glow-dark p-8 sm:p-12 text-white shadow-2xl">
          <div className="absolute inset-0 pointer-events-none dot-grid-pattern opacity-30" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Bring Your Campus Community Together
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Discover student organizations, host campus events, publish bulletin announcements, and connect with peers on CampusHub.
              </p>
            </div>
            <div className="shrink-0">
              <Link to="/clubs/create">
                <Button variant="accent" className="px-6 py-3 text-sm flex items-center gap-2">
                  <span>Get Started</span>
                  <IconArrowRight size={16} />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Plum Footer */}
      <footer className="mt-12 border-t border-slate-800 bg-[#161326] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-slate-800/80">
            {/* Column 1: Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5A5F] font-heading text-base font-black text-white">
                  C
                </div>
                <span className="font-heading text-lg font-bold text-white">CampusHub</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                The central platform for student organizations, campus events, and academic communities across university campuses.
              </p>
            </div>

            {/* Column 2: Product */}
            <div className="space-y-3">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-100">Product</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><Link to="/search" className="hover:text-white transition">Global Search</Link></li>
                <li><Link to="/dashboard" className="hover:text-white transition">Explore Clubs</Link></li>
                <li><Link to="/dashboard" className="hover:text-white transition">Campus Events</Link></li>
                <li><Link to="/dashboard" className="hover:text-white transition">Bulletin News</Link></li>
                <li><Link to="/profile" className="hover:text-white transition">Student Profile</Link></li>
              </ul>
            </div>

            {/* Column 3: Platform */}
            <div className="space-y-3">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-100">Platform</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><span className="hover:text-white transition">About CampusHub</span></li>
                <li><span className="hover:text-white transition">System Status</span></li>
                <li><span className="hover:text-white transition">Platform Roles</span></li>
                {isSystemAdmin && <li><Link to="/admin" className="text-[#FF5A5F] hover:underline font-bold">Admin Portal</Link></li>}
              </ul>
            </div>

            {/* Column 4: Legal & Support */}
            <div className="space-y-3">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-100">Resources</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><span className="hover:text-white transition">Help Center</span></li>
                <li><span className="hover:text-white transition">Privacy Policy</span></li>
                <li><span className="hover:text-white transition">Terms of Service</span></li>
                <li><span className="hover:text-white transition">Security Oversight</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} CampusHub. All rights reserved.</p>
            <p>Designed with precision for campus communities.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
