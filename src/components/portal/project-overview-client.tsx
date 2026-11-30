'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  formatCurrency,
  formatDate,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
} from '@/lib/utils';
import {
  Calendar,
  ArrowRight,
  X,
  CheckCircle2,
  Circle,
  ExternalLink,
  PanelRightOpen,
} from 'lucide-react';
import type { Project, Milestone } from '@/types/database';

export type ProjectWithMilestones = Project & {
  milestones: Milestone[];
};

interface ProjectOverviewClientProps {
  projects: ProjectWithMilestones[];
}

export function ProjectOverviewClient({
  projects,
}: ProjectOverviewClientProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) ?? null;

  return (
    <>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-semibold">
              <tr>
                <th className="px-5 py-3">Project</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Voortgang</th>
                <th className="px-5 py-3">Deadline</th>
                <th className="px-5 py-3 text-right">Budget</th>
                <th className="px-5 py-3 text-right">Actie</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {projects.map((project) => {
                const badge = PROJECT_STATUS_BADGES[project.status];
                const milestones = project.milestones ?? [];
                const total = milestones.length;
                const completed = milestones.filter(
                  (m) => m.completed_at !== null
                ).length;
                const pct =
                  total > 0
                    ? Math.round((completed / total) * 100)
                    : project.status === 'opgeleverd'
                    ? 100
                    : 0;

                return (
                  <tr
                    key={project.id}
                    onClick={() => setSelectedProjectId(project.id)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <td className="px-5 py-4 max-w-xs">
                      <div className="font-semibold text-sm text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                        {project.title}
                      </div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {project.description}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                        />
                        {PROJECT_STATUS_LABELS[project.status]}
                      </span>
                    </td>
                    <td className="px-5 py-4 min-w-[160px]">
                      <div className="flex items-center justify-between text-[11px] text-slate-600 mb-1 tabular-nums">
                        <span>
                          {total > 0
                            ? `${completed}/${total} milestones`
                            : 'Geen milestones'}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pct === 100 ? 'bg-emerald-600' : 'bg-blue-700'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-slate-600 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(project.deadline)}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(Number(project.budget_eur))}
                    </td>
                    <td
                      className="px-5 py-4 whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProjectId(project.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-medium cursor-pointer transition-colors"
                          title="Snelle weergave openen"
                        >
                          <PanelRightOpen className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Preview</span>
                        </button>
                        <Link
                          href={`/portal/projects/${project.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
                        >
                          <span>Openen</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Detailpaneel (Attio-stijl) */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-[1px] flex justify-end"
          onClick={() => setSelectedProjectId(null)}
        >
          <aside
            className="w-full max-w-lg bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-medium border ${
                    PROJECT_STATUS_BADGES[selectedProject.status].bg
                  } ${PROJECT_STATUS_BADGES[selectedProject.status].text} ${
                    PROJECT_STATUS_BADGES[selectedProject.status].border
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      PROJECT_STATUS_BADGES[selectedProject.status].dot
                    }`}
                  />
                  {PROJECT_STATUS_LABELS[selectedProject.status]}
                </span>
                <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                aria-label="Sluit detailpaneel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Kerngegevens */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-medium text-slate-500">
                    Budget
                  </div>
                  <div className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(Number(selectedProject.budget_eur))}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-medium text-slate-500">
                    Deadline
                  </div>
                  <div className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                    {formatDate(selectedProject.deadline)}
                  </div>
                </div>
              </div>

              {/* Intake-omschrijving */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Scope &amp; Intake-omschrijving
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedProject.description}
                </p>
              </div>

              {/* Milestones overzicht */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Milestones ({selectedProject.milestones.length})
                </h4>
                {selectedProject.milestones.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Nog geen milestones ingepland voor dit project.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedProject.milestones.map((m) => {
                      const done = m.completed_at !== null;
                      return (
                        <div
                          key={m.id}
                          className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span
                              className={`text-xs font-medium truncate ${
                                done
                                  ? 'text-slate-500 line-through'
                                  : 'text-slate-900'
                              }`}
                            >
                              {m.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                            {formatDate(m.due_date)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 tabular-nums">
                Ingediend: {formatDate(selectedProject.created_at)}
              </span>
              <Link
                href={`/portal/projects/${selectedProject.id}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium transition-colors"
              >
                <span>Volledig Project Openen</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
