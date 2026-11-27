import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { IntakeForm } from '@/components/portal/intake-form';

export default function PortalIntakePage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        href="/portal"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Mijn Projecten</span>
      </Link>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3 pb-6 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Nieuw Project Aanvragen</h1>
            <p className="text-xs text-slate-400">
              Dien uw wensen in bij Hirschfeld Digital voor een snelle offerte en planning.
            </p>
          </div>
        </div>

        <IntakeForm />
      </div>
    </div>
  );
}
