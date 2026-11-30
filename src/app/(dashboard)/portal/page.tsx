import Link from 'next/link';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import {
  PlusCircle,
  FolderKanban,
  CheckCircle2,
  ListTodo,
  Layers,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { ProjectFilterBar } from '@/components/ui/project-filter-bar';
import {
  ProjectOverviewClient,
  type ProjectWithMilestones,
} from '@/components/portal/project-overview-client';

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

  const queryLower = q.trim().toLowerCase();
  const filteredProjects = projects.filter((p) => {
    const matchesStatus = status === 'all' || p.status === status;
    const matchesQuery =
      !queryLower ||
      p.title.toLowerCase().includes(queryLower) ||
      p.description.toLowerCase().includes(queryLower);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            Welkom terug, {profile.full_name || 'opdrachtgever'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Overzicht van uw lopende projecten, milestones en opleveringen bij Hirschfeld Digital.
          </p>
        </div>

        <Link
          href="/portal/intake"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-medium transition-colors self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Nieuwe project-intake indienen</span>
        </Link>
      </div>

      {/* KPI Cards (Dub.co stijl) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Actieve Projecten</span>
            <Layers className="w-4 h-4 text-blue-700" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {activeProjects.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            In intake, uitvoering of review
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Openstaande Milestones</span>
            <ListTodo className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {openMilestonesCount}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Nog af te ronden tussenstappen
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Afgeronde Projecten</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {completedProjects.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Succesvol opgeleverd
          </p>
        </div>
      </div>

      {/* Projectenweergave + Filter */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            Projectenoverzicht
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {filteredProjects.length} van {projects.length}{' '}
            {projects.length === 1 ? 'project' : 'projecten'}
          </span>
        </div>

        <ProjectFilterBar placeholder="Zoek op projecttitel of omschrijving..." />

        {projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="Nog geen projecten aangemaakt"
            description="U heeft momenteel geen actieve projecten. Start direct een project-intake om samen met ons team aan de slag te gaan."
            ctaLabel="Nieuwe project-intake indienen"
            ctaHref="/portal/intake"
          />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="Geen projecten gevonden"
            description="Er zijn geen projecten die overeenkomen met uw zoekopdracht of statusfilter."
            ctaLabel="Filters Wissen"
            ctaHref="/portal"
          />
        ) : (
          <ProjectOverviewClient projects={filteredProjects} />
        )}
      </div>
    </div>
  );
}
