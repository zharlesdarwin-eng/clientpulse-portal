'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { PROJECT_STATUS_LABELS } from '@/lib/utils';
import { Search, X, Filter } from 'lucide-react';

interface ProjectFilterBarProps {
  placeholder?: string;
}

export function ProjectFilterBar({
  placeholder = 'Zoek op projecttitel...',
}: ProjectFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const initialQ = searchParams.get('q') ?? '';
  const initialStatus = searchParams.get('status') ?? 'all';

  const [query, setQuery] = useState(initialQ);
  const [status, setStatus] = useState(initialStatus);

  const applyFilters = (nextQ: string, nextStatus: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextQ.trim()) {
      params.set('q', nextQ.trim());
    } else {
      params.delete('q');
    }
    if (nextStatus && nextStatus !== 'all') {
      params.set('status', nextStatus);
    } else {
      params.delete('status');
    }

    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };

  const handleReset = () => {
    setQuery('');
    setStatus('all');
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  };

  const hasActiveFilters = query.trim() !== '' || status !== 'all';

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <div className="relative flex-1">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            applyFilters(e.target.value, status);
          }}
          placeholder={placeholder}
          className="w-full pl-9 pr-3.5 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Filter className="w-3.5 h-3.5" />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              applyFilters(query, e.target.value);
            }}
            aria-label="Filter op status"
            className="pl-8 pr-8 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Alle statussen</option>
            {Object.entries(PROJECT_STATUS_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-800 bg-slate-900/90 text-xs text-slate-300 hover:text-white hover:border-slate-700 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
