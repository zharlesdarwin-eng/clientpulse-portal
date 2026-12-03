import { NextResponse } from 'next/server';
import { createClient as createSupabaseAdminClient } from '@supabase/supabase-js';
import { createClient as createServerSupabaseClient } from '@/lib/supabase/server';
import { triggerNotificationEvent } from '@/lib/notifications';
import type { Database, Invoice, Project } from '@/types/database';

async function getDigestClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && serviceKey) {
    return createSupabaseAdminClient<Database>(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return await createServerSupabaseClient();
}

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET || process.env.WEBHOOK_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Niet geautoriseerd' }, { status: 401 });
  }

  try {
    const supabase = await getDigestClient();
    const now = new Date();
    const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const threeDaysAhead = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const [{ data: staleReviewData }, { data: dueInvoicesData }] =
      await Promise.all([
        supabase
          .from('projects')
          .select('id, title, updated_at, client_id')
          .eq('status', 'review')
          .lt('updated_at', fiveDaysAgo.toISOString()),
        supabase
          .from('invoices')
          .select('id, project_id, invoice_number, amount_eur, due_date, status')
          .in('status', ['verzonden', 'verlopen'])
          .lte('due_date', threeDaysAhead),
      ]);

    const staleReviews = (staleReviewData ?? []) as Array<
      Pick<Project, 'id' | 'title' | 'updated_at' | 'client_id'>
    >;
    const dueInvoices = (dueInvoicesData ?? []) as Array<
      Pick<
        Invoice,
        'id' | 'project_id' | 'invoice_number' | 'amount_eur' | 'due_date' | 'status'
      >
    >;

    const todayKey = now.toISOString().split('T')[0];
    const result = await triggerNotificationEvent({
      eventKey: `daily_digest:${todayKey}`,
      eventType: 'status_change',
      payload: {
        digest_date: todayKey,
        stale_review_projects_count: staleReviews.length,
        stale_review_projects: staleReviews,
        due_invoices_count: dueInvoices.length,
        due_invoices: dueInvoices,
      },
    });

    return NextResponse.json({
      success: true,
      digest_date: todayKey,
      stale_review_count: staleReviews.length,
      due_invoices_count: dueInvoices.length,
      notification_status: result.status,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: 'Fout bij uitvoeren van dagelijkse digest',
        details: err instanceof Error ? err.message : 'Onbekende fout',
      },
      { status: 500 }
    );
  }
}
