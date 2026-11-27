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
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Beheerdersdashboard</span>
      </Link>

      <div className="pb-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Klantenbeheer &amp; Uitnodigingen
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Nodig nieuwe B2B-opdrachtgevers uit en bekijk de totale projectomzet per klant.
        </p>
      </div>

      <InviteClientForm />

      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            Alle Klanten &amp; Accounts
          </h2>
          <span className="text-xs text-slate-400">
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
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800 font-medium">
                <tr>
                  <th className="px-6 py-3.5">Contactpersoon</th>
                  <th className="px-6 py-3.5">Bedrijf</th>
                  <th className="px-6 py-3.5">Rol</th>
                  <th className="px-6 py-3.5">Projecten</th>
                  <th className="px-6 py-3.5">Totale Omzet</th>
                  <th className="px-6 py-3.5">Klant sinds</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {clients.map((c) => {
                  const clientProjects = projects.filter(
                    (p) => p.client_id === c.id
                  );
                  const totalBudget = clientProjects.reduce(
                    (sum, p) => sum + Number(p.budget_eur || 0),
                    0
                  );

                  return (
                    <tr key={c.id} className="hover:bg-slate-800/30">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">
                          {c.full_name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {c.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {c.company_name ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-500" />
                            <span>{c.company_name}</span>
                          </span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            c.role === 'admin'
                              ? 'bg-purple-950 text-purple-300 border-purple-800'
                              : 'bg-blue-950 text-blue-300 border-blue-800'
                          }`}
                        >
                          {c.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {clientProjects.length}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-200">
                        {formatCurrency(totalBudget)}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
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
