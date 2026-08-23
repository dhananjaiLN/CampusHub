import { useEffect, useRef, useState } from 'react';
import { IconBell, IconNews, IconUser, IconClub, IconEvent, IconX } from '@/components/Icons';
import { useAuth } from '@/features/auth/use-auth';
import {
  clearAllNotifications,
  deleteNotification,
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  markAsRead,
} from './api';
import type { PublicNotification } from './types';

function renderNotificationIcon(type: string) {
  if (type.startsWith('CLUB_')) return <IconClub size={16} className="text-amber-600" />;
  if (type.startsWith('EVENT_')) return <IconEvent size={16} className="text-indigo-600" />;
  if (type.startsWith('ANNOUNCEMENT_')) return <IconNews size={16} className="text-emerald-600" />;
  if (type.startsWith('MEMBER_')) return <IconUser size={16} className="text-sky-600" />;
  return <IconBell size={16} className="text-[#FF5A5F]" />;
}

export function NotificationBell() {
  const auth = useAuth();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [notifications, setNotifications] = useState<PublicNotification[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentUser = auth.user;

  const fetchUnreadCount = async () => {
    if (!currentUser) return;
    try {
      const data = await getUnreadCount();
      setUnreadCount(data.count);
    } catch {
      // Ignore count fetch errors
    }
  };

  const fetchNotificationList = async () => {
    if (!currentUser) return;
    try {
      setLoading(true);
      const data = await getNotifications(1, 20);
      setNotifications(data.items);
      setUnreadCount(data.unreadCount);
    } catch {
      // Ignore list fetch errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchUnreadCount();
    } else {
      setUnreadCount(0);
      setNotifications([]);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return null;

  const toggleDropdown = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      fetchNotificationList();
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore error
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore error
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllNotifications();
      setNotifications([]);
      setUnreadCount(0);
    } catch {
      // Ignore error
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const target = notifications.find((n) => n.id === id);
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (target && !target.read) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch {
      // Ignore error
    }
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition duration-200 hover:border-slate-300 hover:bg-slate-50 focus:outline-none shadow-sm"
        title="Notifications"
      >
        <IconBell size={18} className="text-slate-700" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF5A5F] px-1 text-[10px] font-extrabold text-white shadow-sm ring-2 ring-white animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl z-50 animate-fadeIn card-shadow">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5">
            <div className="flex items-center gap-2.5">
              <h3 className="font-heading text-sm font-bold text-[#161326]">Notifications</h3>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#FF5A5F]/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FF5A5F] border border-[#FF5A5F]/30">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-xs font-bold text-amber-700 hover:text-amber-800 transition"
                >
                  Mark all read
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 transition"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          <div className="mt-3.5 max-h-84 overflow-y-auto space-y-2.5 pr-1">
            {loading ? (
              <p className="py-8 text-center text-xs font-medium text-slate-500">
                Syncing notifications...
              </p>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                  <IconBell size={20} />
                </div>
                <p className="text-xs font-medium text-slate-500">All caught up! No notifications.</p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => !item.read && handleMarkAsRead(item.id)}
                  className={`group relative flex items-start gap-3 rounded-2xl border p-3.5 transition cursor-pointer ${
                    item.read
                      ? 'border-slate-200/60 bg-slate-50/60 text-slate-500 opacity-80'
                      : 'border-[#FF5A5F]/30 bg-white text-[#161326] shadow-sm'
                  }`}
                >
                  <div className="mt-0.5 p-1.5 rounded-lg bg-slate-100 shrink-0">
                    {renderNotificationIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-[#161326] truncate">{item.title}</h4>
                      <button
                        onClick={(e) => handleDelete(item.id, e)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition"
                        title="Delete notification"
                      >
                        <IconX size={14} />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.message}</p>
                    <span className="mt-2 block text-[10px] font-medium text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
