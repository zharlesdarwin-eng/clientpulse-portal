'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  FolderKanban,
  PlusCircle,
  Receipt,
  Settings,
  Users,
  BellRing,
  ArrowRight,
  Command,
} from 'lucide-react';
import { PROJECT_STATUS_LABELS } from '@/lib/utils';
import type { ProjectStatus } from '@/types/database';

export interface CommandProjectItem {
  id: string;
  title: string;
  status: ProjectStatus;
}

interface CommandPaletteProps {
  isAdmin: boolean;
  projects: CommandProjectItem[];
}

export function CommandPalette({ isAdmin, projects }: CommandPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navItems = isAdmin
    ? [
        { label: 'Projecten & Omzet Overzicht', href: '/admin', icon: FolderKanban },
        { label: 'Klanten & Uitnodigingen', href: '/admin/clients', icon: Users },
        { label: 'Facturatie & Omzetbeheer', href: '/admin/invoices', icon: Receipt },
        { label: 'Webhook & Notificatielog', href: '/admin/notifications', icon: BellRing },
        { label: 'Account & Instellingen', href: '/settings', icon: Settings },
      ]
    : [
        { label: 'Overzicht & Projecten', href: '/portal', icon: FolderKanban },
        { label: 'Nieuwe Project-Intake Indienen', href: '/portal/intake', icon: PlusCircle },
        { label: 'Facturen & Betalingen', href: '/portal/invoices', icon: Receipt },
        { label: 'Account & Instellingen', href: '/settings', icon: Settings },
      ];

  const q = query.trim().toLowerCase();
  const filteredNav = navItems.filter((item) =>
    item.label.toLowerCase().includes(q)
  );
  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(q)
  );

  const navigate = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
        title="Snel zoeken (Ctrl+K of Cmd+K)"
      >
        <Search className="w-3.5 h-3.5" />
        <span>Snel zoeken...</span>
        <kbd className="ml-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono bg-slate-100 border border-slate-200 rounded text-slate-600">
          <Command className="w-2.5 h-2.5" />K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[1px] flex items-start justify-center pt-24 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Zoek pagina's, projecten of acties..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
              />
              <kbd className="px-2 py-0.5 text-[10px] font-mono bg-slate-100 border border-slate-200 rounded text-slate-500">
                ESC
              </kbd>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-3">
              {filteredNav.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Navigatie
                  </div>
                  <div className="space-y-0.5">
                    {filteredNav.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => navigate(item.href)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 text-blue-700" />
                            <span>{item.label}</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredProjects.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Projecten
                  </div>
                  <div className="space-y-0.5">
                    {filteredProjects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() =>
                          navigate(
                            isAdmin
                              ? `/admin/projects/${proj.id}`
                              : `/portal/projects/${proj.id}`
                          )
                        }
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <FolderKanban className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="truncate">{proj.title}</span>
                        </span>
                        <span className="text-[11px] text-slate-500 shrink-0 ml-2">
                          {PROJECT_STATUS_LABELS[proj.status]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredNav.length === 0 && filteredProjects.length === 0 && (
                <div className="py-8 text-center text-xs text-slate-500">
                  Geen resultaten gevonden voor &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
