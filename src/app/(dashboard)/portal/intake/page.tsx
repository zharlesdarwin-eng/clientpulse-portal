import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { IntakeForm } from '@/components/portal/intake-form';

export default function PortalIntakePage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/portal"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Projectenoverzicht</span>
      </Link>

      <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
            Nieuw Project Aanvragen
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Dien uw wensen gestructureerd in bij Hirschfeld Digital voor een snelle offerte en planning.
          </p>
        </div>
      </div>

      <IntakeForm />
    </div>
  );
}
