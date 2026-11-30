import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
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
} from 'lucide-react';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await getCurrentUserProfile();

  if (!user || !profile) {
    redirect('/login');
  }

  const isAdmin = profile.role === 'admin';
  const supabase = await createClient();

  const [{ data: recentUpdates }, { data: paletteProjectsData }] =
    await Promise.all([
      supabase
        .from('project_updates')
        .select(
          `
          id,
          project_id,
          body,
          created_at,
          projects ( id, title ),
          profiles ( full_name, company_name )
        `
        )
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('projects')
        .select('id, title, status')
        .order('updated_at', { ascending: false })
        .limit(30),
    ]);

  const paletteProjects = (paletteProjectsData ?? []) as CommandProjectItem[];

  type RawFeedRow = {
    id: string;
    project_id: string;
    body: string;
    created_at: string;
    projects: { id: string; title: string } | null;
    profiles: { full_name: string; company_name: string | null } | null;
  };

  const feedItems: NotificationFeedItem[] = (
    (recentUpdates ?? []) as unknown as RawFeedRow[]
  ).map((row) => ({
    id: row.id,
    projectId: row.project_id,
    projectTitle: row.projects?.title ?? 'Project',
    authorName:
      row.profiles?.full_name || row.profiles?.company_name || 'Gebruiker',
    body: row.body,
    createdAt: row.created_at,
  }));

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/80 bg-slate-900/60 backdrop-blur flex flex-col justify-between shrink-0">
        <div>
          {/* Brand header */}
          <div className="h-16 border-b border-slate-800/80 flex items-center px-6 gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
              H
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-white leading-tight">
                Hirschfeld Digital
              </div>
              <div className="text-[11px] text-slate-400">ClientPulse Portal</div>
            </div>
          </div>

          {/* User info card */}
          <div className="p-4 mx-3 my-4 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-medium text-xs text-slate-200 truncate">
                {profile.full_name || profile.email}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  isAdmin
                    ? 'bg-purple-950 text-purple-300 border border-purple-750'
                    : 'bg-blue-950 text-blue-300 border border-blue-750'
                }`}
              >
                {isAdmin ? 'Admin' : 'Klant'}
              </span>
            </div>
            {profile.company_name && (
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="truncate">{profile.company_name}</span>
              </div>
            )}
            <div className="text-[11px] text-slate-500 truncate mt-0.5">
              {profile.email}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {isAdmin ? (
              <>
                <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Beheer
                </div>
                <Link
                  href="/admin"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <FolderKanban className="w-4 h-4 text-purple-400" />
                  <span>Projecten &amp; Omzet</span>
                </Link>
                <Link
                  href="/admin/clients"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <Users className="w-4 h-4 text-indigo-400" />
                  <span>Klanten &amp; Uitnodigingen</span>
                </Link>
                <Link
                  href="/admin/invoices"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <Receipt className="w-4 h-4 text-emerald-400" />
                  <span>Facturatie</span>
                </Link>
                <Link
                  href="/admin/notifications"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <BellRing className="w-4 h-4 text-amber-400" />
                  <span>Webhook &amp; Notificatielog</span>
                </Link>
                <Link
                  href="/portal"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-blue-400" />
                  <span>Klantweergave (Portal)</span>
                </Link>
              </>
            ) : (
              <>
                <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Klantenportaal
                </div>
                <Link
                  href="/portal"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <FolderKanban className="w-4 h-4 text-blue-400" />
                  <span>Mijn Projecten</span>
                </Link>
                <Link
                  href="/portal/intake"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-400" />
                  <span>Nieuw Project Aanvragen</span>
                </Link>
                <Link
                  href="/portal/invoices"
                  className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                >
                  <Receipt className="w-4 h-4 text-amber-400" />
                  <span>Facturen &amp; Betalingen</span>
                </Link>
              </>
            )}

            <div className="pt-3 mt-3 border-t border-slate-800/60">
              <Link
                href="/settings"
                className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Instellingen</span>
              </Link>
            </div>
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-3 border-t border-slate-800/80 space-y-2">
          <div className="flex items-center gap-2 px-3 py-1 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>RLS Beveiligd</span>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="h-16 border-b border-slate-800/80 bg-slate-900/40 px-8 flex items-center justify-between sticky top-0 z-20 backdrop-blur">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>ClientPulse</span>
            <span>/</span>
            <span className="text-white font-medium">
              {isAdmin ? 'Agency Beheeromgeving' : 'Klantenportaal'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <CommandPalette isAdmin={isAdmin} projects={paletteProjects} />
            <NotificationBell items={feedItems} isAdmin={isAdmin} />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Systeem Online
            </span>
          </div>
        </header>

        <main className="p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
