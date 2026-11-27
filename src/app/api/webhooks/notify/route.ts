import { NextResponse } from 'next/server';
import { z } from 'zod';
import { triggerNotificationEvent } from '@/lib/notifications';
import { getCurrentUserProfile } from '@/lib/supabase/server';

const notifyPayloadSchema = z.object({
  event_key: z.string().min(1, 'event_key is verplicht'),
  event_type: z.string().min(1, 'event_type is verplicht'),
  payload: z.record(z.unknown()),
});

export async function POST(request: Request) {
  try {
    const { user } = await getCurrentUserProfile();
    const webhookSecretHeader = request.headers.get('x-webhook-secret');
    const configuredSecret = process.env.WEBHOOK_SECRET;

    // Sta geauthenticeerde gebruikers of requests met geldig webhook secret toe
    const hasValidSecret =
      Boolean(configuredSecret) && webhookSecretHeader === configuredSecret;

    if (!user && !hasValidSecret) {
      return NextResponse.json({ error: 'Niet geautoriseerd' }, { status: 401 });
    }

    const json = await request.json();
    const parseResult = notifyPayloadSchema.safeParse(json);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Ongeldige payload', details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { event_key, payload, event_type } = parseResult.data;
    const result = await triggerNotificationEvent({
      eventKey: event_key,
      eventType: event_type,
      payload,
    });

    if (result.status === 'already_processed') {
      return NextResponse.json(
        {
          success: true,
          status: result.status,
          event_key,
          sent_at: result.sentAt,
          message: result.message,
        },
        { status: 200 }
      );
    }

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          status: result.status,
          event_key,
          error: result.message,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        status: result.status,
        event_key,
        message: result.message,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Interne serverfout bij verwerken van notificatie',
        details: error instanceof Error ? error.message : 'Onbekende fout',
      },
      { status: 500 }
    );
  }
}
