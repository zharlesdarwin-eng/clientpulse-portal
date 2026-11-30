'use client';

import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

interface ErrorViewProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
  backHref?: string;
  backLabel?: string;
}

export function ErrorView({
  error,
  reset,
  title = 'Er is een onverwachte fout opgetreden',
  backHref = '/portal',
  backLabel = 'Terug naar overzicht',
}: ErrorViewProps) {
  return (
    <div className="max-w-xl mx-auto my-12 p-8 rounded-xl bg-white border border-red-200 text-center space-y-5">
      <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 mx-auto">
        <AlertTriangle className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h2 className="text-base sm:text-lg font-semibold text-slate-900">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600">
          {error.message ||
            'Het laden van deze pagina is mislukt. Probeer het opnieuw of keer terug.'}
        </p>
        {error.digest && (
          <p className="text-[11px] font-mono text-slate-500 tabular-nums">
            Foutcode: {error.digest}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Opnieuw proberen</span>
        </button>

        <Link
          href={backHref}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-medium transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </Link>
      </div>
    </div>
  );
}
