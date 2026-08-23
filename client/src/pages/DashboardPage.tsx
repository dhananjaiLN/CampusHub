import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { IconClub, IconSparkles, IconBell, IconPlus, IconUser } from '@/components/Icons';
import { Tabs } from '@/components/Tabs';
import { useAuth } from '@/features/auth/use-auth';
import { getClubs } from '@/features/clubs/api';
import { ClubGrid } from '@/features/clubs/ClubGrid';
import type { PublicClub } from '@/features/clubs/types';
import { getUnreadCount } from '@/features/notifications/api';

export function DashboardPage() {
  const auth = useAuth();
  const userName = auth.user?.name ?? 'Student';
  const isSystemAdmin = auth.user?.role === 'ADMIN';

  const [clubs, setClubs] = useState<PublicClub[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'clubs' | 'my-clubs'>('clubs');

  useEffect(() => {
    async function loadData() {
      try {
        const [clubData, notifData] = await Promise.all([
          getClubs(),
          getUnreadCount().catch(() => ({ count: 0 })),
        ]);
        setClubs(clubData);
        setUnreadCount(notifData.count);
      } catch {
        // Ignore load error
      }
    }
    loadData();
  }, []);

  const myClubs = clubs.filter(
    (c) => c.owner.id === auth.user?.id || c.isMember === true,
  );

  return (
    <section className="space-y-8 animate-fadeIn">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 card-shadow">
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2">
            <Badge variant={isSystemAdmin ? 'admin' : 'student'}>
              {isSystemAdmin ? 'Administrator Portal' : 'Student Hub'}
            </Badge>
          </div>

          <div>
            <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tight text-[#161326] leading-none">
              Hello, <span className="bg-gradient-to-r from-[#FF5A5F] to-amber-500 bg-clip-text text-transparent">{userName}</span>!
            </h1>
            <p className="mt-3 max-w-2xl text-xs sm:text-sm leading-relaxed text-slate-600 font-medium">
              Welcome to CampusHub. Discover active student organizations, participate in upcoming events, view club announcements, and connect with communities across campus.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!isSystemAdmin && (
              <Link to="/clubs/create">
                <Button variant="accent" className="flex items-center gap-2">
                  <IconPlus size={16} />
                  <span>Request New Club</span>
                </Button>
              </Link>
            )}
            <Link to="/profile">
              <Button variant="secondary" className="flex items-center gap-2">
                <IconUser size={16} />
                <span>My Profile</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Product Metrics Grid - Non-Uniform Distinct Card Treatments */}
      <div className="grid gap-5 sm:grid-cols-3">
        {/* Stat Card 1: Indigo Left-Border + Large Gradient Number */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 card-shadow border-l-4 border-l-indigo-600">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-700">
              Enrolled Clubs
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <IconClub size={20} />
            </div>
          </div>
          <p className="mt-3 font-heading text-3xl font-black bg-gradient-to-r from-[#161326] to-indigo-600 bg-clip-text text-transparent">
            {myClubs.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 font-medium">Active club memberships</p>
        </div>

        {/* Stat Card 2: Amber Tinted Wash + Active Sparkline Progress Bar */}
        <div className="relative overflow-hidden rounded-3xl border border-amber-200/80 bg-amber-50/50 p-6 card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800">
              Approved Organizations
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100/80 text-amber-700">
              <IconSparkles size={20} />
            </div>
          </div>
          <p className="mt-3 font-heading text-3xl font-black text-amber-900">
            {clubs.length}
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-amber-200 overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(100, (clubs.length / 10) * 100)}%` }} />
          </div>
          <p className="mt-1 text-[11px] text-amber-800 font-medium">Active campus clubs</p>
        </div>

        {/* Stat Card 3: Coral Tinted Wash + Unread Count Badge Pulse */}
        <div className="relative overflow-hidden rounded-3xl border border-rose-200/80 bg-rose-50/50 p-6 card-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-800">
              Notifications
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100/80 text-[#FF5A5F]">
              <IconBell size={20} />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <p className="font-heading text-3xl font-black text-[#FF5A5F]">
              {unreadCount}
            </p>
            {unreadCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF5A5F] px-2.5 py-0.5 text-[10px] font-extrabold text-white animate-pulse">
                New Updates
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-rose-700 font-medium">Unread updates requiring review</p>
        </div>
      </div>

      {/* Navigation Tabs for Clubs */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Tabs
            tabs={[
              { id: 'clubs', label: 'Explore Clubs', count: clubs.length },
              { id: 'my-clubs', label: 'My Clubs', count: myClubs.length },
            ]}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as any)}
          />
        </div>

        {/* Render Club Directory */}
        <ClubGrid filterMode={activeTab === 'my-clubs' ? 'mine' : 'all'} />
      </div>
    </section>
  );
}
