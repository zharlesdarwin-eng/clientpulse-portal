import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import { formatDateTime } from '@/lib/utils';
import { EmptyState } from '@/components/ui/empty-state';
import { BellRing, ArrowLeft, CheckCircle2 } from 'lucide-react';
import type { NotificationEvent } from '@/types/database';

export default async function AdminNotificationsPage() {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    redirect('/login');
  }
  if (profile.role !== 'admin') {
    redirect('/portal');
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('notification_events')
    .select('*')
    .order('sent_at', { ascending: false })
    .limit(100);

  const events = (data ?? []) as NotificationEvent[];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Terug naar Beheerdersdashboard</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Notificatie &amp; Webhook Log
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Idempotent overzicht van uitgaande projectnotificaties en n8n webhook-events.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 self-start">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>{events.length} geregistreerde events</span>
        </span>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="Nog geen webhook-events geregistreerd"
          description="Zodra er een project-intake wordt ingediend, een status wijzigt of een bericht wordt geplaatst, verschijnt het event hier."
          ctaLabel="Naar Projecten"
          ctaHref="/admin"
        />
      ) : (
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800 font-medium">
                <tr>
                  <th className="px-6 py-3.5">Event Key (Idempotency)</th>
                  <th className="px-6 py-3.5">Payload</th>
                  <th className="px-6 py-3.5 text-right">Verwerkt op</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-4 font-mono text-[11px] text-blue-300 whitespace-nowrap">
                      {ev.event_key}
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      <pre className="text-[11px] font-mono bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 max-w-xl overflow-x-auto">
                        {JSON.stringify(ev.payload, null, 2)}
                      </pre>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-400 whitespace-nowrap">
                      {formatDateTime(ev.sent_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
