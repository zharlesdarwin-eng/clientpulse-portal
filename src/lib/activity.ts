import { createClient } from '@/lib/supabase/server';
import type { Json } from '@/types/database';

export type ActivityActionType =
  | 'intake_created'
  | 'status_change'
  | 'milestone_created'
  | 'milestone_completed'
  | 'file_uploaded'
  | 'file_deleted'
  | 'invoice_created'
  | 'invoice_paid';

export async function logProjectActivity({
  projectId,
  actorId,
  actionType,
  summary,
  metadata = {},
}: {
  projectId: string;
  actorId: string | null;
  actionType: ActivityActionType;
  summary: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    const supabase = await createClient();
    await supabase.from('activity_logs').insert({
      project_id: projectId,
      actor_id: actorId,
      action_type: actionType,
      summary,
      metadata: metadata as unknown as Json,
    });
  } catch (err) {
    console.warn('[ActivityLog] Kon activiteit niet opslaan:', err);
  }
}
