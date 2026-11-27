'use server';

import { revalidatePath } from 'next/cache';
import { createClient as createSupabaseAdminClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { getCurrentUserProfile } from '@/lib/supabase/server';
import type { ActionState } from '@/app/actions/projects';
import type { Database } from '@/types/database';

const inviteClientSchema = z.object({
  email: z
    .string({ required_error: 'E-mailadres is verplicht' })
    .trim()
    .email('Voer een geldig zakelijk e-mailadres in'),
  full_name: z
    .string({ required_error: 'Naam is verplicht' })
    .trim()
    .min(2, 'Naam moet minimaal 2 tekens bevatten')
    .max(100),
  company_name: z
    .string({ required_error: 'Bedrijfsnaam is verplicht' })
    .trim()
    .min(2, 'Bedrijfsnaam moet minimaal 2 tekens bevatten')
    .max(120),
});

export async function inviteClientAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen nieuwe klanten uitnodigen.',
    };
  }

  const parsed = inviteClientSchema.safeParse({
    email: formData.get('email'),
    full_name: formData.get('full_name'),
    company_name: formData.get('company_name'),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'Controleer de invoervelden en probeer het opnieuw.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return {
      success: false,
      error:
        'SUPABASE_SERVICE_ROLE_KEY is nog niet geconfigureerd in .env.local. Voeg deze sleutel toe om e-mailuitnodigingen te versturen.',
    };
  }

  const adminClient = createSupabaseAdminClient<Database>(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  const { error: inviteError } =
    await adminClient.auth.admin.inviteUserByEmail(parsed.data.email, {
      data: {
        full_name: parsed.data.full_name,
        company_name: parsed.data.company_name,
      },
    });

  if (inviteError) {
    return {
      success: false,
      error: inviteError.message || 'Kon uitnodiging niet versturen.',
    };
  }

  revalidatePath('/admin/clients');
  revalidatePath('/admin');
  return { success: true };
}
