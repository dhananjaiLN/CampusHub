import { Link, Navigate } from 'react-router-dom';
import { Button } from '@/components/Button';
import {
  IconCode,
  IconTrophy,
  IconTheater,
  IconMusic,
  IconBook,
  IconRocket,
  IconSparkles,
  IconArrowRight,
  IconCheck,
  IconEvent,
} from '@/components/Icons';
import { useAuth } from '@/features/auth/use-auth';

const LOGO_MARQUEE = [
  'Tech Society',
  'Robotics Guild',
  'Cultural Union',
  'Athletics League',
  'Literary Club',
  'Music Ensemble',
  'Design Studio',
  'Founders Club',
];

const CATEGORIES_PREVIEW = [
  {
    name: 'Technology & Code',
    topBorder: 'border-t-4 border-indigo-500',
    linkColor: 'text-indigo-600 hover:text-indigo-700',
    icon: <IconCode size={20} className="text-indigo-600" />,
    desc: 'Build software products, participate in hackathons, and learn modern engineering.',
  },
  {
    name: 'Sports & Athletics',
    topBorder: 'border-t-4 border-orange-500',
    linkColor: 'text-orange-600 hover:text-orange-700',
    icon: <IconTrophy size={20} className="text-orange-600" />,
    desc: 'Compete in intramural tournaments, fitness groups, and varsity athletic leagues.',
  },
  {
    name: 'Cultural & Arts',
    topBorder: 'border-t-4 border-emerald-500',
    linkColor: 'text-emerald-600 hover:text-emerald-700',
    icon: <IconTheater size={20} className="text-emerald-600" />,
    desc: 'Celebrate diversity through traditional festivals, drama, dance, and cultural showcases.',
  },
  {
    name: 'Music & Performance',
    topBorder: 'border-t-4 border-pink-500',
    linkColor: 'text-pink-600 hover:text-pink-700',
    icon: <IconMusic size={20} className="text-pink-600" />,
    desc: 'Collaborate with vocalists, instrumentalists, bands, and acoustic jam sessions.',
  },
  {
    name: 'Literature & Debate',
    topBorder: 'border-t-4 border-sky-500',
    linkColor: 'text-sky-600 hover:text-sky-700',
    icon: <IconBook size={20} className="text-sky-600" />,
    desc: 'Participate in model UN, book discussions, creative writing workshops, and debates.',
  },
  {
    name: 'Entrepreneurship & VC',
    topBorder: 'border-t-4 border-rose-500',
    linkColor: 'text-rose-600 hover:text-rose-700',
    icon: <IconRocket size={20} className="text-rose-600" />,
    desc: 'Pitch startup ideas, network with alumni founders, and access campus venture funds.',
  },
];

export function HomePage() {
  const auth = useAuth();

  if (auth.isRestoringSession) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#FFFCF8] px-6 text-[#161326]">
        <div className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-8 py-6 text-xs text-slate-600 card-shadow">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#FF5A5F] border-t-transparent" />
          <span>Restoring session...</span>
        </div>
      </div>
    );
  }

  if (auth.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#FFFCF8] text-[#161326] flex flex-col selection:bg-[#FF5A5F]/20 selection:text-[#161326]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#FFFCF8]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#161326] via-[#282240] to-indigo-950 font-heading text-lg font-black text-white shadow-md">
              C
            </div>
            <span className="font-heading text-xl font-bold tracking-tight text-[#161326]">
              CampusHub
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button variant="accent" className="flex items-center gap-1.5">
                <span>Get Started</span>
                <IconArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 space-y-16">
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:px-8 text-center space-y-8 animate-fadeIn">
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-800">
              <IconSparkles size={14} className="text-amber-600" />
              <span>The Modern Student Community Operating System</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#161326] leading-none">
              Empowering Student Organizations Across Campus
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto font-medium">
              Discover student clubs, register for campus events, publish bulletin announcements, and manage member directories in one unified platform.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link to="/register">
                <Button variant="accent" className="px-6 py-3 text-sm flex items-center gap-2">
                  <span>Register Your Organization</span>
                  <IconArrowRight size={16} />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" className="px-6 py-3 text-sm">
                  Sign In to Portal
                </Button>
              </Link>
            </div>
          </div>

          {/* Realistic Product Frame with Floating Badges */}
          <div className="relative mx-auto max-w-5xl pt-4">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 card-shadow">
              {/* Browser Chrome Bar */}
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/70 px-4 py-2.5 rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[11px] font-medium text-slate-500">campushub.edu/dashboard</span>
                <div className="w-12" />
              </div>

              {/* Realistic App UI Preview Surface */}
              <div className="bg-[#FFFCF8] p-6 text-left space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF5A5F]">
                      Active Campus Community
                    </span>
                    <h3 className="font-heading text-xl font-bold text-[#161326]">Robotics & AI Guild</h3>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                    APPROVED
                  </span>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 card-shadow">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Members</span>
                    <p className="font-heading text-xl font-bold text-[#161326] mt-1">128 Students</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 card-shadow">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Next Event</span>
                    <p className="font-heading text-xl font-bold text-indigo-600 mt-1">Aug 24 Hackathon</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 card-shadow">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Bulletins</span>
                    <p className="font-heading text-xl font-bold text-emerald-600 mt-1">4 Posted</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Floating Badge Cards */}
            <div className="hidden sm:flex absolute -top-2 -left-6 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl animate-fadeIn card-shadow">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <IconEvent size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#161326]">Event Registration Confirmed</p>
                <p className="text-[10px] text-slate-500">2 slots remaining</p>
              </div>
            </div>

            <div className="hidden sm:flex absolute -bottom-4 -right-6 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl animate-fadeIn card-shadow">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <IconCheck size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#161326]">Club Application Approved</p>
                <p className="text-[10px] text-slate-500">By Administrator</p>
              </div>
            </div>
          </div>
        </section>

        {/* Logo Marquee Section */}
        <section className="border-y border-slate-200/80 bg-white py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
              Trusted by Leading Student Organizations & Clubs
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8 text-xs font-bold text-slate-400 uppercase tracking-wider">
              {LOGO_MARQUEE.map((logo, idx) => (
                <span key={idx} className="hover:text-slate-700 transition">
                  • {logo}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Category Cards Section with Disciplined 4px Top Borders */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[#161326]">
              Explore Clubs by Category
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Whatever your passion, find your student community on CampusHub.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES_PREVIEW.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-3xl border border-slate-200 bg-white p-6 card-shadow card-shadow-hover flex flex-col justify-between ${item.topBorder}`}
              >
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                    {item.icon}
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#161326]">{item.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed min-h-[36px]">{item.desc}</p>
                </div>
                <div className="pt-4 border-t border-slate-100 mt-4">
                  <Link to="/register" className={`text-xs font-bold flex items-center gap-1 ${item.linkColor}`}>
                    <span>Explore Community</span>
                    <IconArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-800 bg-[#161326] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-slate-800/80">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5A5F] font-heading text-base font-black text-white">
                  C
                </div>
                <span className="font-heading text-lg font-bold text-white">CampusHub</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                The central platform for student organizations, campus events, and academic communities.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-100">Product</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><Link to="/login" className="hover:text-white transition">Explore Clubs</Link></li>
                <li><Link to="/login" className="hover:text-white transition">Campus Events</Link></li>
                <li><Link to="/login" className="hover:text-white transition">Bulletin News</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-100">Platform</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><span className="hover:text-white transition">About CampusHub</span></li>
                <li><span className="hover:text-white transition">System Status</span></li>
                <li><span className="hover:text-white transition">Platform Roles</span></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-100">Resources</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><span className="hover:text-white transition">Help Center</span></li>
                <li><span className="hover:text-white transition">Privacy Policy</span></li>
                <li><span className="hover:text-white transition">Terms of Service</span></li>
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
