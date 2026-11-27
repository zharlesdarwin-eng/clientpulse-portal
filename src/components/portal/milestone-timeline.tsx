import { formatDate, formatDateTime } from '@/lib/utils';
import { CheckCircle2, Clock, Circle } from 'lucide-react';
import type { Milestone } from '@/types/database';

interface MilestoneTimelineProps {
  milestones: Milestone[];
}

export function MilestoneTimeline({ milestones }: MilestoneTimelineProps) {
  if (milestones.length === 0) {
    return (
      <div className="text-center py-8 px-4 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-xs text-slate-400">
        Er zijn nog geen milestones ingepland voor dit project.
      </div>
    );
  }

  return (
    <div className="relative pl-7 space-y-5 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
      {milestones.map((milestone, index) => {
        const isCompleted = milestone.completed_at !== null;
        return (
          <div key={milestone.id} className="relative group">
            <div
              className={`absolute -left-7 top-1 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                isCompleted
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/60 shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-500 border border-slate-700'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-3 h-3" />
              )}
            </div>

            <div
              className={`rounded-xl p-4 border transition-colors ${
                isCompleted
                  ? 'bg-emerald-950/10 border-emerald-900/40'
                  : 'bg-slate-950/60 border-slate-800/80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-500">
                    #{index + 1}
                  </span>
                  <h4
                    className={`text-sm font-semibold ${
                      isCompleted ? 'text-emerald-100' : 'text-white'
                    }`}
                  >
                    {milestone.title}
                  </h4>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium border ${
                      isCompleted
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    {isCompleted ? 'Voltooid' : 'Openstaand'}
                  </span>
                </div>
              </div>

              {milestone.description && (
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  {milestone.description}
                </p>
              )}

              <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Deadline: {formatDate(milestone.due_date)}
                </span>
                {isCompleted && milestone.completed_at && (
                  <span className="text-emerald-400/90">
                    Afgerond op {formatDateTime(milestone.completed_at)}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
