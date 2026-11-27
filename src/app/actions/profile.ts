'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import type { ActionState } from '@/app/actions/projects';

const profileUpdateSchema = z.object({
  full_name: z
    .string({ required_error: 'Naam is verplicht' })
    .trim()
    .min(2, 'Naam moet minimaal 2 tekens bevatten')
    .max(100),
  company_name: z
    .string()
    .trim()
    .max(120)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  kvk_number: z
    .string()
    .trim()
    .max(30)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  vat_number: z
    .string()
    .trim()
    .max(30)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

const passwordUpdateSchema = z
  .object({
    password: z
      .string({ required_error: 'Nieuw wachtwoord is verplicht' })
      .min(8, 'Wachtwoord moet minimaal 8 tekens bevatten')
      .max(100),
    confirmPassword: z.string({ required_error: 'Bevestig uw wachtwoord' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'De wachtwoorden komen niet overeen.',
    path: ['confirmPassword'],
  });

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { user } = await getCurrentUserProfile();
  if (!user) {
    return { success: false, error: 'U moet ingelogd zijn.' };
  }

  const parsed = profileUpdateSchema.safeParse({
    full_name: formData.get('full_name'),
    company_name: formData.get('company_name'),
    kvk_number: formData.get('kvk_number'),
    vat_number: formData.get('vat_number'),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'Controleer de ingevulde gegevens.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: parsed.data.full_name,
      company_name: parsed.data.company_name,
      kvk_number: parsed.data.kvk_number,
      vat_number: parsed.data.vat_number,
    })
    .eq('id', user.id);

  if (error) {
    return {
      success: false,
      error: 'Kon profielgegevens niet opslaan. Probeer het opnieuw.',
    };
  }

  revalidatePath('/settings');
  revalidatePath('/portal');
  revalidatePath('/admin');
  return { success: true };
}

export async function updatePasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { user } = await getCurrentUserProfile();
  if (!user) {
    return { success: false, error: 'U moet ingelogd zijn.' };
  }

  const parsed = passwordUpdateSchema.safeParse({
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'Controleer uw wachtwoord.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      success: false,
      error: error.message || 'Kon wachtwoord niet wijzigen.',
    };
  }

  return { success: true };
}
