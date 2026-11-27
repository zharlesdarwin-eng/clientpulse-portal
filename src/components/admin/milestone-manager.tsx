'use client';

import { useState, useTransition } from 'react';
import {
  toggleMilestoneCompletionAction,
  reorderMilestoneAction,
  deleteMilestoneAction,
} from '@/app/actions/projects';
import { formatDate, formatDateTime } from '@/lib/utils';
import { MilestoneForm } from '@/components/admin/milestone-form';
import {
  CheckCircle2,
  Circle,
  ArrowUp,
  ArrowDown,
  Trash2,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { Milestone } from '@/types/database';

interface MilestoneManagerProps {
  projectId: string;
  milestones: Milestone[];
}

export function MilestoneManager({ projectId, milestones }: MilestoneManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleToggle = (milestone: Milestone) => {
    setError(null);
    setActiveId(milestone.id);
    startTransition(async () => {
      const result = await toggleMilestoneCompletionAction(
        projectId,
        milestone.id,
        milestone.completed_at === null
      );
      if (!result.success) {
        setError(result.error || 'Kon milestone niet bijwerken.');
      }
      setActiveId(null);
    });
  };

  const handleReorder = (milestoneId: string, direction: 'up' | 'down') => {
    setError(null);
    setActiveId(milestoneId);
    startTransition(async () => {
      const result = await reorderMilestoneAction(projectId, milestoneId, direction);
      if (!result.success) {
        setError(result.error || 'Kon volgorde niet aanpassen.');
      }
      setActiveId(null);
    });
  };

  const handleDelete = (milestoneId: string) => {
    setError(null);
    setActiveId(milestoneId);
    startTransition(async () => {
      const result = await deleteMilestoneAction(projectId, milestoneId);
      if (!result.success) {
        setError(result.error || 'Kon milestone niet verwijderen.');
      }
      setActiveId(null);
    });
  };

  const nextSortOrder =
    milestones.length > 0
      ? Math.max(...milestones.map((m) => m.sort_order)) + 1
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-purple-400" />
            <span>Milestones Beheer</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Voeg milestones toe, pas de volgorde aan of vink opgeleverde stappen af.
          </p>
        </div>
        <MilestoneForm projectId={projectId} nextSortOrder={nextSortOrder} />
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {milestones.length === 0 ? (
        <div className="p-6 text-center rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-xs text-slate-400">
          Nog geen milestones aangemaakt voor dit project. Klik op &ldquo;Milestone Toevoegen&rdquo; om te starten.
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map((m, idx) => {
            const isCompleted = m.completed_at !== null;
            const isItemLoading = isPending && activeId === m.id;

            return (
              <div
                key={m.id}
                className={`p-4 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCompleted
                    ? 'bg-emerald-950/15 border-emerald-900/40'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggle(m)}
                    title={
                      isCompleted
                        ? 'Markeer als openstaand'
                        : 'Markeer als voltooid'
                    }
                    className={`mt-0.5 shrink-0 rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                      isCompleted
                        ? 'text-emerald-400 hover:text-emerald-300'
                        : 'text-slate-500 hover:text-blue-400'
                    }`}
                  >
                    {isItemLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono text-slate-500">
                        #{idx + 1}
                      </span>
                      <span
                        className={`font-semibold text-sm ${
                          isCompleted ? 'text-emerald-100 line-through decoration-emerald-500/50' : 'text-white'
                        }`}
                      >
                        {m.title}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${
                          isCompleted
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                            : 'bg-amber-950 text-amber-300 border-amber-800'
                        }`}
                      >
                        {isCompleted ? 'Voltooid' : 'Openstaand'}
                      </span>
                    </div>

                    {m.description && (
                      <p className="text-xs text-slate-400 mt-1">{m.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Vervaldatum: {formatDate(m.due_date)}
                      </span>
                      {isCompleted && m.completed_at && (
                        <span className="text-emerald-400/80">
                          Afgerond: {formatDateTime(m.completed_at)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Acties: voltooien, herordenen, verwijderen */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    disabled={isPending || idx === 0}
                    onClick={() => handleReorder(m.id, 'up')}
                    title="Omhoog verplaatsen"
                    className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:border-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || idx === milestones.length - 1}
                    onClick={() => handleReorder(m.id, 'down')}
                    title="Omlaag verplaatsen"
                    className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:border-slate-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(m.id)}
                    title="Milestone verwijderen"
                    className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-red-400 hover:border-red-900/60 disabled:opacity-30 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
