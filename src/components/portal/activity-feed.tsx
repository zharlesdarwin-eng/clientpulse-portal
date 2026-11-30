import { formatDateTime } from '@/lib/utils';
import {
  Activity,
  CheckCircle2,
  FileUp,
  Trash2,
  Receipt,
  GitCommitHorizontal,
  Sparkles,
} from 'lucide-react';
import type { ActivityLog } from '@/types/database';

interface ActivityFeedProps {
  logs: ActivityLog[];
}

function getActionIcon(actionType: string) {
  switch (actionType) {
    case 'milestone_completed':
    case 'milestone_created':
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
    case 'file_uploaded':
      return <FileUp className="w-3.5 h-3.5 text-blue-700" />;
    case 'file_deleted':
      return <Trash2 className="w-3.5 h-3.5 text-red-600" />;
    case 'invoice_created':
    case 'invoice_paid':
      return <Receipt className="w-3.5 h-3.5 text-amber-600" />;
    case 'intake_created':
      return <Sparkles className="w-3.5 h-3.5 text-indigo-600" />;
    default:
      return <GitCommitHorizontal className="w-3.5 h-3.5 text-slate-600" />;
  }
}

export function ActivityFeed({ logs }: ActivityFeedProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-6 text-xs text-slate-500">
        Nog geen systeemactiviteit geregistreerd.
      </div>
    );
  }

  return (
    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
      {logs.map((log) => (
        <div
          key={log.id}
          className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200"
        >
          <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
            {getActionIcon(log.action_type)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-700 leading-snug">{log.summary}</p>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-1 tabular-nums">
              <Activity className="w-3 h-3" />
              <span>{formatDateTime(log.created_at)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
