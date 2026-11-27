import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import {
  formatCurrency,
  formatDate,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
} from '@/lib/utils';
import { ClientTable } from '@/components/admin/client-table';
import { EmptyState } from '@/components/ui/empty-state';
import { ProjectFilterBar } from '@/components/ui/project-filter-bar';
import { Users, Euro, FolderKanban, ArrowRight, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import type { Project, Profile, Milestone } from '@/types/database';

type ProjectWithRelations = Project & {
  profiles: Profile | null;
  milestones: Milestone[];
};

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q = '', status = 'all' } = await searchParams;
  const { user, profile } = await getCurrentUserProfile();

  if (!user || !profile) {
    redirect('/login');
  }

  if (profile.role !== 'admin') {
    redirect('/portal');
  }

  const supabase = await createClient();

  const [{ data: projectsData }, { data: clientsData }] = await Promise.all([
    supabase
      .from('projects')
      .select(
        `
        *,
        profiles (
          id,
          email,
          full_name,
          company_name,
          role,
          created_at
        ),
        milestones (*)
      `
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  const projects = (projectsData ?? []) as unknown as ProjectWithRelations[];
  const clients = (clientsData ?? []) as Profile[];

  const totalRevenue = projects.reduce(
    (sum, p) => sum + Number(p.budget_eur || 0),
    0
  );
  const pendingIntakes = projects.filter((p) => p.status === 'intake');
  const inProgress = projects.filter(
    (p) => p.status === 'in_uitvoering' || p.status === 'in_voorbereiding'
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Agency Beheerdersdashboard
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-950 text-purple-300 border border-purple-800">
              RBAC: Admin
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Overzicht van alle opdrachtgevers, portfolio-omzet, intake-verzoeken en milestone-voortgang.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Portfolio Omzet</span>
            <Euro className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {formatCurrency(totalRevenue)}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Totaal Klanten</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {clients.filter((c) => c.role === 'client').length}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Openstaande Intakes</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-400">
            {pendingIntakes.length}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>In Uitvoering</span>
            <FolderKanban className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-indigo-400">
            {inProgress.length}
          </div>
        </div>
      </div>

      {/* Tabel met projecten en statussen */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Alle Projecten &amp; Opdrachtgevers
            </h2>
            <span className="text-xs text-slate-400">
              {projects.length} projecten in beheer
            </span>
          </div>
          <ProjectFilterBar placeholder="Zoek op projecttitel, klantnaam of bedrijf..." />
        </div>

        {(() => {
          const queryLower = q.trim().toLowerCase();
          const filteredProjects = projects.filter((p) => {
            const matchesStatus = status === 'all' || p.status === status;
            const clientLabel = `${p.profiles?.company_name ?? ''} ${p.profiles?.full_name ?? ''} ${p.profiles?.email ?? ''}`.toLowerCase();
            const matchesQuery =
              !queryLower ||
              p.title.toLowerCase().includes(queryLower) ||
              clientLabel.includes(queryLower);
            return matchesStatus && matchesQuery;
          });

          if (projects.length === 0) {
            return (
              <div className="p-6">
                <EmptyState
                  icon={FolderKanban}
                  title="Geen projecten gevonden"
                  description="Er zijn nog geen projecten ingediend door opdrachtgevers. Zodra een klant een intake indient, verschijnt deze hier."
                  ctaLabel="Naar Klantweergave"
                  ctaHref="/portal/intake"
                />
              </div>
            );
          }

          if (filteredProjects.length === 0) {
            return (
              <div className="p-6">
                <EmptyState
                  icon={FolderKanban}
                  title="Geen overeenkomende projecten"
                  description="Pas uw zoekterm of statusfilter aan om projecten te tonen."
                  ctaLabel="Filters Wissen"
                  ctaHref="/admin"
                />
              </div>
            );
          }

          return (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800 font-medium">
                  <tr>
                    <th className="px-6 py-3.5">Project</th>
                    <th className="px-6 py-3.5">Klant / Bedrijf</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Milestones</th>
                    <th className="px-6 py-3.5">Budget</th>
                    <th className="px-6 py-3.5">Deadline</th>
                    <th className="px-6 py-3.5 text-right">Actie</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredProjects.map((project) => {
                  const badge = PROJECT_STATUS_BADGES[project.status];
                  const milestones = project.milestones ?? [];
                  const completed = milestones.filter(
                    (m) => m.completed_at !== null
                  ).length;

                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-white">
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="hover:text-blue-400 transition-colors"
                        >
                          {project.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        <div>
                          {project.profiles?.company_name ||
                            project.profiles?.full_name ||
                            'Onbekend'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {project.profiles?.email}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${badge.bg} ${badge.text} border ${badge.border}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                          />
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {milestones.length > 0 ? (
                          <span>
                            {completed}/{milestones.length} voltooid
                          </span>
                        ) : (
                          <span className="text-slate-500">Geen</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-200">
                        {formatCurrency(Number(project.budget_eur))}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {formatDate(project.deadline)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          <span>Beheren</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>

      {/* Klantenoverzicht */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            Geregistreerde Gebruikers
          </h2>
          <span className="text-xs text-slate-400">{clients.length} accounts</span>
        </div>
        <ClientTable clients={clients} />
      </div>
    </div>
  );
}
