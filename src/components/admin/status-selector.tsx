'use client';

import { useState, useTransition } from 'react';
import { updateProjectStatusAction } from '@/app/actions/projects';
import { PROJECT_STATUS_LABELS } from '@/lib/utils';
import type { ProjectStatus } from '@/types/database';
import { Loader2, Check } from 'lucide-react';

interface StatusSelectorProps {
  currentStatus: ProjectStatus;
  projectId: string;
}

export function StatusSelector({ currentStatus, projectId }: StatusSelectorProps) {
  const [status, setStatus] = useState<ProjectStatus>(currentStatus);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextStatus = e.target.value as ProjectStatus;
    setStatus(nextStatus);
    setError(null);
    setSaved(false);

    startTransition(async () => {
      const result = await updateProjectStatusAction(projectId, nextStatus);
      if (!result.success) {
        setError(result.error || 'Status wijzigen mislukt.');
        setStatus(currentStatus);
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    });
  };

  return (
    <div className="space-y-1">
      <div className="inline-flex items-center gap-2">
        <select
          value={status}
          onChange={handleChange}
          disabled={isPending}
          aria-label="Projectstatus wijzigen"
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 cursor-pointer disabled:opacity-50"
        >
          {Object.entries(PROJECT_STATUS_LABELS).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
        {isPending && <Loader2 className="w-4 h-4 animate-spin text-blue-700" />}
        {saved && !isPending && (
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
            <Check className="w-3.5 h-3.5" />
            Opgeslagen
          </span>
        )}
      </div>
      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
