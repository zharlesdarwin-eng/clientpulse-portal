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
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Projectenoverzicht</span>
      </Link>

      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
          Facturen &amp; Betalingen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Overzicht van alle termijnfacturen en betalingen voor uw projecten bij Hirschfeld Digital.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Openstaand Bedrag</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(totalOpen)}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Reeds Voldaan</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(totalPaid)}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Receipt className="w-5 h-5 text-blue-700" />
          <span>Alle Facturen</span>
        </h2>
        <InvoiceList invoices={invoices} showPayButton={true} />
      </div>
    </div>
  );
}
