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
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Beheerdersdashboard</span>
      </Link>

      <div className="pb-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Facturatie &amp; Omzetbeheer
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Centraal overzicht van alle verstuurde, openstaande en betaalde termijnfacturen.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Betaald</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">
            {formatCurrency(totalPaid)}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Openstaand</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-400">
            {formatCurrency(totalOpen)}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 uppercase tracking-wider">
            <span>Aantal Facturen</span>
            <Receipt className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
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
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800 font-medium">
                <tr>
                  <th className="px-6 py-3.5">Factuurnr.</th>
                  <th className="px-6 py-3.5">Project &amp; Klant</th>
                  <th className="px-6 py-3.5">Omschrijving</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Bedrag</th>
                  <th className="px-6 py-3.5">Vervaldatum</th>
                  <th className="px-6 py-3.5 text-right">Project</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {invoices.map((inv) => {
                  const badge = INVOICE_STATUS_BADGES[inv.status];
                  return (
                    <tr key={inv.id} className="hover:bg-slate-800/30">
                      <td className="px-6 py-4 font-mono font-semibold text-white">
                        {inv.invoice_number}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-200">
                          {inv.projects?.title ?? 'Project'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {inv.projects?.profiles?.company_name ||
                            inv.projects?.profiles?.full_name ||
                            '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {inv.description}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                          />
                          {INVOICE_STATUS_LABELS[inv.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">
                        {formatCurrency(Number(inv.amount_eur))}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {formatDate(inv.due_date)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/projects/${inv.project_id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300"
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
