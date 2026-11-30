import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import {
  formatCurrency,
  formatDate,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
} from '@/lib/utils';
import { MilestoneTimeline } from '@/components/portal/milestone-timeline';
import {
  UpdateThread,
  type ProjectUpdateWithAuthor,
} from '@/components/portal/update-thread';
import { FileVault } from '@/components/portal/FileVault';
import { RealtimeProjectSync } from '@/components/portal/realtime-project-sync';
import { ClientSignOffCard } from '@/components/portal/client-signoff-card';
import { InvoiceList } from '@/components/portal/invoice-list';
import { ActivityFeed } from '@/components/portal/activity-feed';
import {
  ArrowLeft,
  Calendar,
  FileText,
  CheckCircle2,
  MessageSquare,
  Receipt,
  Activity,
} from 'lucide-react';
import type {
  Project,
  Milestone,
  ProjectFile,
  Invoice,
  ActivityLog,
} from '@/types/database';

export default async function ClientProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await getCurrentUserProfile();

  if (!user) {
    return null;
  }

  const supabase = await createClient();

  const { data: projectData } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();

  if (!projectData) {
    notFound();
  }

  const project = projectData as Project;

  const [
    { data: milestonesData },
    { data: updatesData },
    { data: filesData },
    { data: invoicesData },
    { data: activityData },
  ] = await Promise.all([
    supabase
      .from('milestones')
      .select('*')
      .eq('project_id', id)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('project_updates')
      .select('*, profiles(id, full_name, company_name, role)')
      .eq('project_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('project_files')
      .select('*')
      .eq('project_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('invoices')
      .select('*')
      .eq('project_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('activity_logs')
      .select('*')
      .eq('project_id', id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const milestones = (milestonesData ?? []) as Milestone[];
  const updates = (updatesData ?? []) as unknown as ProjectUpdateWithAuthor[];
  const files = (filesData ?? []) as ProjectFile[];
  const invoices = (invoicesData ?? []) as Invoice[];
  const activityLogs = (activityData ?? []) as ActivityLog[];

  const badge = PROJECT_STATUS_BADGES[project.status];
  const completedCount = milestones.filter((m) => m.completed_at !== null).length;
  const progressPct =
    milestones.length > 0
      ? Math.round((completedCount / milestones.length) * 100)
      : project.status === 'opgeleverd'
      ? 100
      : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Link
        href="/portal"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Projectenoverzicht</span>
      </Link>

      {/* Project Header */}
      <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium ${badge.bg} ${badge.text} border ${badge.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                Aangemaakt op {formatDate(project.created_at)}
              </span>
              <RealtimeProjectSync projectId={project.id} />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
              {project.title}
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed whitespace-pre-line">
              {project.description}
            </p>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="text-xs text-slate-500">Budget</div>
            <div className="text-xl font-semibold text-slate-900 tabular-nums">
              {formatCurrency(Number(project.budget_eur))}
            </div>
            <div className="mt-1 flex items-center sm:justify-end gap-1 text-xs text-slate-500 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Deadline: {formatDate(project.deadline)}</span>
            </div>
          </div>
        </div>

        {/* Voortgangsbalk */}
        <div className="pt-4 border-t border-slate-200 space-y-1.5">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-slate-600">
              Projectvoortgang ({completedCount} van {milestones.length} milestones voltooid)
            </span>
            <span className="font-semibold text-slate-900">{progressPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                progressPct === 100 ? 'bg-emerald-600' : 'bg-blue-700'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* B2B Sign-off kaart voor intake & review */}
      <ClientSignOffCard projectId={project.id} status={project.status} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Milestones timeline & Updates */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-5">
              <CheckCircle2 className="w-5 h-5 text-blue-700" />
              <span>Milestones &amp; Voortgang</span>
            </h2>
            <MilestoneTimeline milestones={milestones} />
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-5">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              <span>Project Updates &amp; Berichten</span>
            </h2>
            <UpdateThread projectId={project.id} updates={updates} />
          </div>
        </div>

        {/* Bestandskluis, Facturen & Activity */}
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                <span>Documenten / Deliverables</span>
              </h2>
            </div>
            <FileVault
              projectId={project.id}
              files={files}
              currentUserId={user.id}
              isAdmin={false}
            />
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
              <Receipt className="w-5 h-5 text-amber-600" />
              <span>Facturen &amp; Termijnen</span>
            </h2>
            <InvoiceList invoices={invoices} showPayButton={true} />
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-indigo-600" />
              <span>Activity &amp; Audit Log</span>
            </h2>
            <ActivityFeed logs={activityLogs} />
          </div>
        </div>
      </div>
    </div>
  );
}
