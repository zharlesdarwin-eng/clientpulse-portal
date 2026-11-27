import { createClient as createSupabaseAdminClient } from '@supabase/supabase-js';
import { createClient as createServerSupabaseClient } from '@/lib/supabase/server';
import type { Database, Json, NotificationEvent } from '@/types/database';

export type NotificationEventType =
  | 'intake_created'
  | 'status_change'
  | 'new_message'
  | 'file_uploaded';

export interface TriggerNotificationInput {
  eventKey: string;
  eventType: NotificationEventType | string;
  payload: Record<string, unknown>;
}

export interface TriggerNotificationResult {
  success: boolean;
  status: 'delivered' | 'already_processed' | 'logged_only' | 'error';
  eventKey: string;
  sentAt?: string;
  message?: string;
}

/**
 * Geeft een minuut-nauwkeurige timestamp terug (YYYYMMDDHHmm) voor idempotente event_keys.
 */
export function getTimestampMinute(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(
    date.getUTCDate()
  )}${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}`;
}

async function getNotificationDbClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceRoleKey) {
    return createSupabaseAdminClient<Database>(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return await createServerSupabaseClient();
}

/**
 * Idempotente notificatie-helper:
 * 1. Controleert of event_key reeds bestaat in notification_events.
 * 2. Slaat nieuw event op in notification_events.
 * 3. Stuurt JSON POST naar process.env.N8N_WEBHOOK_URL met X-Webhook-Secret header (indien ingesteld).
 */
export async function triggerNotificationEvent({
  eventKey,
  eventType,
  payload,
}: TriggerNotificationInput): Promise<TriggerNotificationResult> {
  try {
    const supabase = await getNotificationDbClient();

    // 1. Idempotency check
    const { data: existingData } = await supabase
      .from('notification_events')
      .select('id, sent_at')
      .eq('event_key', eventKey)
      .maybeSingle();

    const existingEvent = existingData as Pick<
      NotificationEvent,
      'id' | 'sent_at'
    > | null;

    if (existingEvent) {
      return {
        success: true,
        status: 'already_processed',
        eventKey,
        sentAt: existingEvent.sent_at,
        message: 'Notificatie is reeds eerder verwerkt (idempotent genegeerd).',
      };
    }

    const enrichedPayload = {
      event_type: eventType,
      ...payload,
    } as unknown as Json;

    // 2. Registreer event in database
    const { error: insertError } = await supabase
      .from('notification_events')
      .insert({
        event_key: eventKey,
        payload: enrichedPayload,
      });

    if (insertError) {
      if (insertError.code === '23505') {
        return {
          success: true,
          status: 'already_processed',
          eventKey,
          message: 'Notificatie is reeds eerder verwerkt (duplicate key).',
        };
      }
      console.warn(
        '[Notification] Kon event niet opslaan in notification_events:',
        insertError.message
      );
    }

    // 3. Verstuur naar n8n webhook indien geconfigureerd
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    if (!webhookUrl) {
      console.info(
        `[Notification] N8N_WEBHOOK_URL niet geconfigureerd. Event gelogd: ${eventKey} (${eventType})`,
        payload
      );
      return {
        success: true,
        status: 'logged_only',
        eventKey,
        message: 'Event gelogd (N8N_WEBHOOK_URL ontbreekt).',
      };
    }

    const webhookSecret = process.env.WEBHOOK_SECRET ?? '';
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Secret': webhookSecret,
      },
      body: JSON.stringify({
        event_key: eventKey,
        event_type: eventType,
        timestamp: new Date().toISOString(),
        payload,
      }),
    });

    if (!response.ok) {
      console.error(
        `[Notification] Webhook gaf status ${response.status} terug voor ${eventKey}`
      );
      return {
        success: false,
        status: 'error',
        eventKey,
        message: `Webhook gaf HTTP ${response.status} terug.`,
      };
    }

    return {
      success: true,
      status: 'delivered',
      eventKey,
    };
  } catch (error) {
    console.error('[Notification] Onverwachte fout bij notificatie:', error);
    return {
      success: false,
      status: 'error',
      eventKey,
      message: error instanceof Error ? error.message : 'Onbekende fout',
    };
  }
}
