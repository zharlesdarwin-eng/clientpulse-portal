'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoutButton } from '@/components/ui/logout-button';
import {
  NotificationBell,
  type NotificationFeedItem,
} from '@/components/ui/notification-bell';
import {
  CommandPalette,
  type CommandProjectItem,
} from '@/components/ui/command-palette';
import {
  FolderKanban,
  PlusCircle,
  Users,
  ShieldCheck,
  Building2,
  ExternalLink,
  BellRing,
  Settings,
  Receipt,
  Menu,
  X,
} from 'lucide-react';
import type { Profile } from '@/types/database';

interface DashboardShellProps {
  profile: Profile;
  feedItems: NotificationFeedItem[];
  paletteProjects: CommandProjectItem[];
  children: React.ReactNode;
}

export function DashboardShell({
  profile,
  feedItems,
  paletteProjects,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = profile.role === 'admin';

  const navLinks = isAdmin
    ? [
        {
          label: 'Projecten & Omzet',
          href: '/admin',
          icon: FolderKanban,
          exact: true,
        },
        {
          label: 'Klanten & Uitnodigingen',
          href: '/admin/clients',
          icon: Users,
          exact: false,
        },
        {
          label: 'Facturatie',
          href: '/admin/invoices',
          icon: Receipt,
          exact: false,
        },
        {
          label: 'Webhook & Notificatielog',
          href: '/admin/notifications',
          icon: BellRing,
          exact: false,
        },
        {
          label: 'Klantweergave (Portal)',
          href: '/portal',
          icon: ExternalLink,
          exact: false,
        },
      ]
    : [
        {
          label: 'Overzicht & Projecten',
          href: '/portal',
          icon: FolderKanban,
          exact: true,
        },
        {
          label: 'Nieuwe Project-Intake',
          href: '/portal/intake',
          icon: PlusCircle,
          exact: false,
        },
        {
          label: 'Facturen & Betalingen',
          href: '/portal/invoices',
          icon: Receipt,
          exact: false,
        },
      ];

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full bg-white border-r border-slate-200">
      <div>
        {/* Brand Header */}
        <div className="h-16 border-b border-slate-200 flex items-center justify-between px-5">
          <Link
            href={isAdmin ? '/admin' : '/portal'}
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-700 flex items-center justify-center font-bold text-white text-sm">
              H
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-slate-900 leading-tight">
                Hirschfeld Digital
              </div>
              <div className="text-[11px] text-slate-500">ClientPulse Portal</div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Sluit menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Organisatie / Klantcontext */}
        <div className="p-3.5 mx-3 my-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-semibold text-xs text-slate-900 truncate">
              {profile.full_name || profile.email}
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border ${
                isAdmin
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {isAdmin ? 'Admin' : 'Klant'}
            </span>
          </div>
          {profile.company_name && (
            <div className="text-[11px] text-slate-600 flex items-center gap-1.5 truncate">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{profile.company_name}</span>
            </div>
          )}
          <div className="text-[11px] text-slate-500 truncate mt-0.5">
            {profile.email}
          </div>
        </div>

        {/* Navigatie */}
        <nav className="px-3 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {isAdmin ? 'Agency Beheer' : 'Klantenportaal'}
          </div>
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 border border-blue-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-blue-700' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-200">
            <Link
              href="/settings"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                pathname === '/settings'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
            >
              <Settings
                className={`w-4 h-4 shrink-0 ${
                  pathname === '/settings' ? 'text-blue-700' : 'text-slate-400'
                }`}
              />
              <span>Instellingen</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-200 space-y-1.5">
        <div className="flex items-center gap-2 px-3 py-1 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>RLS Beveiligd</span>
        </div>
        <LogoutButton />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-slate-900/30 backdrop-blur-[1px]"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-64 h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-200 bg-white px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              aria-label="Open navigatiemenu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
              <span>ClientPulse</span>
              <span>/</span>
              <span className="text-slate-900 font-medium">
                {isAdmin ? 'Agency Beheeromgeving' : 'Klantenportaal'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <CommandPalette isAdmin={isAdmin} projects={paletteProjects} />
            <NotificationBell items={feedItems} isAdmin={isAdmin} />
          </div>
        </header>

        <main className="p-4 sm:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
