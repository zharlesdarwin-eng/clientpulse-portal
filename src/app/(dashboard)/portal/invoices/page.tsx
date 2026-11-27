import Link from 'next/link';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';
import { InvoiceList } from '@/components/portal/invoice-list';
import { ArrowLeft, Receipt, CheckCircle2, Clock } from 'lucide-react';
import type { Invoice } from '@/types/database';

export default async function PortalInvoicesPage() {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });

  const invoices = (data ?? []) as Invoice[];

  const totalPaid = invoices
    .filter((i) => i.status === 'betaald')
    .reduce((sum, i) => sum + Number(i.amount_eur), 0);

  const totalOpen = invoices
    .filter((i) => i.status === 'verzonden' || i.status === 'verlopen')
    .reduce((sum, i) => sum + Number(i.amount_eur), 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link
        href="/portal"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Mijn Projecten</span>
      </Link>

      <div className="pb-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Facturen &amp; Betalingen
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Overzicht van alle termijnfacturen en betalingen voor uw projecten bij Hirschfeld Digital.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Openstaand Bedrag</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-400">
            {formatCurrency(totalOpen)}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Reeds Voldaan</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">
            {formatCurrency(totalPaid)}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <h2 className="text-base font-semibold text-white flex items-center gap-2">
          <Receipt className="w-5 h-5 text-blue-400" />
          <span>Alle Facturen</span>
        </h2>
        <InvoiceList invoices={invoices} showPayButton={true} />
      </div>
    </div>
  );
}
