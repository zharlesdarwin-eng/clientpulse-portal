'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, MessageSquare, ArrowRight } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

export interface NotificationFeedItem {
  id: string;
  projectId: string;
  projectTitle: string;
  authorName: string;
  body: string;
  createdAt: string;
}

interface NotificationBellProps {
  items: NotificationFeedItem[];
  isAdmin: boolean;
}

export function NotificationBell({ items, isAdmin }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = Math.max(0, items.length - seenCount);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      setSeenCount(items.length);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notificaties openen"
        className="relative p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-blue-700 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white border border-slate-200 shadow-lg z-30 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Recente Projectupdates
            </span>
            {isAdmin && (
              <Link
                href="/admin/notifications"
                onClick={() => setIsOpen(false)}
                className="text-[11px] text-blue-700 hover:text-blue-800 font-medium"
              >
                Webhook Log &rarr;
              </Link>
            )}
          </div>

          {items.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Nog geen recente projectupdates.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={
                    isAdmin
                      ? `/admin/projects/${item.projectId}`
                      : `/portal/projects/${item.projectId}`
                  }
                  onClick={() => setIsOpen(false)}
                  className="block p-3.5 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 truncate">
                      <MessageSquare className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.projectTitle}</span>
                    </div>
                    <ArrowRight className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                    <strong className="text-slate-900">{item.authorName}:</strong>{' '}
                    {item.body}
                  </p>
                  <div className="mt-1 text-[10px] text-slate-500 tabular-nums">
                    {formatDateTime(item.createdAt)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
