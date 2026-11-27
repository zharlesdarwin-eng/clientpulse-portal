import Link from 'next/link';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import {
  formatCurrency,
  formatDate,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
} from '@/lib/utils';
import {
  PlusCircle,
  FolderKanban,
  Calendar,
  ArrowRight,
  CheckCircle2,
  ListTodo,
  Layers,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ProjectFilterBar } from '@/components/ui/project-filter-bar';
import type { Project, Milestone } from '@/types/database';

type ProjectWithMilestones = Project & {
  milestones: Milestone[];
};

export default async function ClientPortalPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q = '', status = 'all' } = await searchParams;
  const { user, profile } = await getCurrentUserProfile();

  if (!user || !profile) {
    return null;
  }

  const supabase = await createClient();
  const { data: projectsData } = await supabase
    .from('projects')
    .select('*, milestones(*)')
    .order('created_at', { ascending: false });

  const projects = (projectsData ?? []) as unknown as ProjectWithMilestones[];

  const activeProjects = projects.filter((p) => p.status !== 'opgeleverd');
  const completedProjects = projects.filter((p) => p.status === 'opgeleverd');
  const openMilestonesCount = projects.reduce(
    (count, project) =>
      count + (project.milestones ?? []).filter((m) => !m.completed_at).length,
    0
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner / Welkom */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Welkom terug, {profile.full_name || 'opdrachtgever'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Hier vindt u een overzicht van al uw lopende projecten, milestones en opleveringen bij Hirschfeld Digital.
          </p>
        </div>

        <Link
          href="/portal/intake"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-md shadow-blue-600/25 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Nieuw Project Aanvragen</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Actieve Projecten</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-white">
            {activeProjects.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Projecten in intake, uitvoering of review
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Openstaande Milestones</span>
            <ListTodo className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-amber-400">
            {openMilestonesCount}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Nog af te ronden tussenstappen
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Afgeronde Projecten</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-400">
            {completedProjects.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Succesvol opgeleverd
          </p>
        </div>
      </div>

      {/* Projectlijst */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Mijn Projecten</h2>
          <span className="text-xs text-slate-400">
            {projects.length} {projects.length === 1 ? 'project' : 'projecten'}
          </span>
        </div>

        <ProjectFilterBar placeholder="Zoek op projecttitel of omschrijving..." />

        {(() => {
          const queryLower = q.trim().toLowerCase();
          const filteredProjects = projects.filter((p) => {
            const matchesStatus = status === 'all' || p.status === status;
            const matchesQuery =
              !queryLower ||
              p.title.toLowerCase().includes(queryLower) ||
              p.description.toLowerCase().includes(queryLower);
            return matchesStatus && matchesQuery;
          });

          if (projects.length === 0) {
            return (
              <EmptyState
                icon={FolderKanban}
                title="Nog geen projecten aangemaakt"
                description="U heeft momenteel geen actieve projecten. Start direct een projectintake om samen met ons team aan de slag te gaan."
                ctaLabel="Eerste Project Indienen"
                ctaHref="/portal/intake"
              />
            );
          }

          if (filteredProjects.length === 0) {
            return (
              <EmptyState
                icon={FolderKanban}
                title="Geen projecten gevonden"
                description="Er zijn geen projecten die overeenkomen met uw zoekopdracht of statusfilter."
                ctaLabel="Filters Wissen"
                ctaHref="/portal"
              />
            );
          }

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProjects.map((project) => {
              const badge = PROJECT_STATUS_BADGES[project.status];
              const milestones = project.milestones ?? [];
              const totalMilestones = milestones.length;
              const completedMilestones = milestones.filter(
                (m) => m.completed_at !== null
              ).length;
              const progressPct =
                totalMilestones > 0
                  ? Math.round((completedMilestones / totalMilestones) * 100)
                  : project.status === 'opgeleverd'
                  ? 100
                  : 0;

              return (
                <Link
                  key={project.id}
                  href={`/portal/projects/${project.id}`}
                  className="block p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.bg} ${badge.text} border ${badge.border}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {PROJECT_STATUS_LABELS[project.status]}
                      </span>
                      <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                        {project.title}
                      </h3>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                  </div>

                  <p className="mt-3 text-sm text-slate-400 line-clamp-2">
                    {project.description}
                  </p>

                  {/* Voortgangsbalk op basis van afgeronde milestones */}
                  <div className="mt-5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        {totalMilestones > 0
                          ? `${completedMilestones} van ${totalMilestones} milestones voltooid`
                          : 'Nog geen milestones ingepland'}
                      </span>
                      <span className="font-semibold text-slate-200">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          progressPct === 100 ? 'bg-emerald-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>Deadline: {formatDate(project.deadline)}</span>
                    </div>
                    <div className="font-semibold text-slate-200">
                      {formatCurrency(Number(project.budget_eur))}
                    </div>
                  </div>
                </Link>
              );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
