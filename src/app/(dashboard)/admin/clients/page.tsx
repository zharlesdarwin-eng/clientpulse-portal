import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import { formatCurrency, formatDate } from '@/lib/utils';
import { InviteClientForm } from '@/components/admin/invite-client-form';
import { EmptyState } from '@/components/ui/empty-state';
import { ArrowLeft, Users, Building2 } from 'lucide-react';
import type { Profile, Project } from '@/types/database';

export default async function AdminClientsPage() {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    redirect('/login');
  }
  if (profile.role !== 'admin') {
    redirect('/portal');
  }

  const supabase = await createClient();

  const [{ data: clientsData }, { data: projectsData }] = await Promise.all([
    supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('projects')
      .select('id, client_id, budget_eur, status, updated_at'),
  ]);

  const clients = (clientsData ?? []) as Profile[];
  const projects = (projectsData ?? []) as Array<
    Pick<Project, 'id' | 'client_id' | 'budget_eur' | 'status' | 'updated_at'>
  >;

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
          Klantenbeheer &amp; Uitnodigingen
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Nodig nieuwe B2B-opdrachtgevers uit en bekijk de totale projectomzet per klant.
        </p>
      </div>

      <InviteClientForm />

      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Alle Klanten &amp; Accounts
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {clients.length} accounts
          </span>
        </div>

        {clients.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="Nog geen klanten"
              description="Nodig hierboven uw eerste opdrachtgever uit."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-200 font-semibold">
                <tr>
                  <th className="px-6 py-3">Contactpersoon</th>
                  <th className="px-6 py-3">Bedrijf</th>
                  <th className="px-6 py-3">Rol</th>
                  <th className="px-6 py-3">Projecten</th>
                  <th className="px-6 py-3">Totale Omzet</th>
                  <th className="px-6 py-3">Klant sinds</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {clients.map((c) => {
                  const clientProjects = projects.filter(
                    (p) => p.client_id === c.id
                  );
                  const totalBudget = clientProjects.reduce(
                    (sum, p) => sum + Number(p.budget_eur || 0),
                    0
                  );

                  return (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">
                          {c.full_name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {c.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {c.company_name ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            <span>{c.company_name}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                            c.role === 'admin'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}
                        >
                          {c.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-700 tabular-nums">
                        {clientProjects.length}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(totalBudget)}
                      </td>
                      <td className="px-6 py-4 text-slate-500 tabular-nums">
                        {formatDate(c.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
