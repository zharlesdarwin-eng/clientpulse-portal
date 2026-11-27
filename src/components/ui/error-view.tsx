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
    <div className="max-w-xl mx-auto my-12 p-8 rounded-2xl bg-slate-900/80 border border-red-900/50 text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400 mx-auto">
        <AlertTriangle className="w-7 h-7" />
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <p className="text-xs sm:text-sm text-slate-400">
          {error.message ||
            'Het laden van deze pagina is mislukt. Probeer het opnieuw of keer terug.'}
        </p>
        {error.digest && (
          <p className="text-[11px] font-mono text-slate-500">
            Foutcode: {error.digest}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md cursor-pointer transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Opnieuw proberen</span>
        </button>

        <Link
          href={backHref}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800/60 text-xs font-semibold transition-all"
        >
          <Home className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </Link>
      </div>
    </div>
  );
}
