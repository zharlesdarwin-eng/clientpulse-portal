import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import {
  formatCurrency,
  formatDate,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_BADGES,
} from '@/lib/utils';
import { EmptyState } from '@/components/ui/empty-state';
import { ArrowLeft, Receipt, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import type { Invoice, Project, Profile } from '@/types/database';

type InvoiceWithProject = Invoice & {
  projects: (Pick<Project, 'id' | 'title'> & {
    profiles: Pick<Profile, 'full_name' | 'company_name'> | null;
  }) | null;
};

export default async function AdminInvoicesPage() {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    redirect('/login');
  }
  if (profile.role !== 'admin') {
    redirect('/portal');
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('invoices')
    .select(
      `
      *,
      projects (
        id,
        title,
        profiles (
          full_name,
          company_name
        )
      )
    `
    )
    .order('created_at', { ascending: false });

  const invoices = (data ?? []) as unknown as InvoiceWithProject[];

  const totalPaid = invoices
    .filter((i) => i.status === 'betaald')
    .reduce((sum, i) => sum + Number(i.amount_eur), 0);

  const totalOpen = invoices
    .filter((i) => i.status === 'verzonden' || i.status === 'verlopen')
    .reduce((sum, i) => sum + Number(i.amount_eur), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Beheerdersdashboard</span>
      </Link>

      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
          Facturatie &amp; Omzetbeheer
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Centraal overzicht van alle verstuurde, openstaande en betaalde termijnfacturen.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Betaald</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(totalPaid)}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Openstaand</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(totalOpen)}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Aantal Facturen</span>
            <Receipt className="w-4 h-4 text-blue-700" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
            {invoices.length}
          </div>
        </div>
      </div>

      {invoices.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Nog geen facturen aangemaakt"
          description="Open een project om een eerste termijnfactuur aan te maken."
          ctaLabel="Naar Projecten"
          ctaHref="/admin"
        />
      ) : (
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-6 py-3">Factuurnr.</th>
                  <th className="px-6 py-3">Project &amp; Klant</th>
                  <th className="px-6 py-3">Omschrijving</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Bedrag</th>
                  <th className="px-6 py-3">Vervaldatum</th>
                  <th className="px-6 py-3 text-right">Project</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {invoices.map((inv) => {
                  const badge = INVOICE_STATUS_BADGES[inv.status];
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-semibold text-slate-900 tabular-nums">
                        {inv.invoice_number}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">
                          {inv.projects?.title ?? 'Project'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {inv.projects?.profiles?.company_name ||
                            inv.projects?.profiles?.full_name ||
                            '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {inv.description}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-lg ${badge.dot}`}
                          />
                          {INVOICE_STATUS_LABELS[inv.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(Number(inv.amount_eur))}
                      </td>
                      <td className="px-6 py-4 text-slate-500 tabular-nums">
                        {formatDate(inv.due_date)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/projects/${inv.project_id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
                        >
                          <span>Beheren</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
