import { formatDate, formatDateTime } from '@/lib/utils';
import { CheckCircle2, Clock, Circle } from 'lucide-react';
import type { Milestone } from '@/types/database';

interface MilestoneTimelineProps {
  milestones: Milestone[];
}

export function MilestoneTimeline({ milestones }: MilestoneTimelineProps) {
  if (milestones.length === 0) {
    return (
      <div className="text-center py-8 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
        Er zijn nog geen milestones ingepland voor dit project.
      </div>
    );
  }

  return (
    <div className="relative pl-7 space-y-4 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-px before:bg-slate-200">
      {milestones.map((milestone, index) => {
        const isCompleted = milestone.completed_at !== null;
        return (
          <div key={milestone.id} className="relative group">
            <div
              className={`absolute -left-7 top-1 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                isCompleted
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  : 'bg-white text-slate-400 border border-slate-200'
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
                  ? 'bg-emerald-50/40 border-emerald-200/80'
                  : 'bg-slate-50/60 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    #{index + 1}
                  </span>
                  <h4
                    className={`text-sm font-semibold ${
                      isCompleted ? 'text-slate-900' : 'text-slate-900'
                    }`}
                  >
                    {milestone.title}
                  </h4>
                </div>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-lg font-medium border self-start sm:self-auto ${
                    isCompleted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {isCompleted ? 'Voltooid' : 'Openstaand'}
                </span>
              </div>

              {milestone.description && (
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {milestone.description}
                </p>
              )}

              <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Deadline: {formatDate(milestone.due_date)}
                </span>
                {isCompleted && milestone.completed_at && (
                  <span className="text-emerald-700 font-medium">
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
