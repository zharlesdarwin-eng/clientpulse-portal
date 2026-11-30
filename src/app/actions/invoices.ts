'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import { logProjectActivity } from '@/lib/activity';
import {
  triggerNotificationEvent,
  getTimestampMinute,
} from '@/lib/notifications';
import type { ActionState } from '@/app/actions/projects';
import type { Invoice, InvoiceStatus, Project } from '@/types/database';

const createInvoiceSchema = z.object({
  invoice_number: z
    .string({ required_error: 'Factuurnummer is verplicht' })
    .trim()
    .min(3, 'Factuurnummer moet minimaal 3 tekens bevatten')
    .max(40),
  description: z
    .string({ required_error: 'Omschrijving is verplicht' })
    .trim()
    .min(5, 'Geef een duidelijke omschrijving van minimaal 5 tekens')
    .max(200),
  amount_eur: z.coerce
    .number({
      required_error: 'Bedrag is verplicht',
      invalid_type_error: 'Voer een geldig bedrag in',
    })
    .positive('Bedrag moet groter zijn dan € 0,00'),
  due_date: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.trim() !== '' ? v.trim() : null)),
});

function revalidateInvoicePaths(projectId: string) {
  revalidatePath('/portal');
  revalidatePath('/portal/invoices');
  revalidatePath('/admin');
  revalidatePath('/admin/invoices');
  revalidatePath(`/portal/projects/${projectId}`);
  revalidatePath(`/admin/projects/${projectId}`);
}

export async function createInvoiceAction(
  projectId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen facturen aanmaken.',
    };
  }

  const parsed = createInvoiceSchema.safeParse({
    invoice_number: formData.get('invoice_number'),
    description: formData.get('description'),
    amount_eur: formData.get('amount_eur'),
    due_date: formData.get('due_date'),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'Controleer de factuurgegevens en probeer het opnieuw.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('invoices').insert({
    project_id: projectId,
    invoice_number: parsed.data.invoice_number,
    description: parsed.data.description,
    amount_eur: parsed.data.amount_eur,
    due_date: parsed.data.due_date,
    status: 'verzonden',
  });

  if (error) {
    if (error.code === '23505') {
      return {
        success: false,
        error: `Factuurnummer '${parsed.data.invoice_number}' bestaat al.`,
      };
    }
    return { success: false, error: 'Kon de factuur niet opslaan.' };
  }

  await triggerNotificationEvent({
    eventKey: `invoice_created:${projectId}:${parsed.data.invoice_number}`,
    eventType: 'status_change',
    payload: {
      project_id: projectId,
      invoice_number: parsed.data.invoice_number,
      amount_eur: parsed.data.amount_eur,
      description: parsed.data.description,
    },
  });

  await logProjectActivity({
    projectId,
    actorId: user.id,
    actionType: 'invoice_created',
    summary: `Factuur ${parsed.data.invoice_number} aangemaakt (${parsed.data.description}).`,
    metadata: {
      invoice_number: parsed.data.invoice_number,
      amount_eur: parsed.data.amount_eur,
    },
  });

  revalidateInvoicePaths(projectId);
  return { success: true };
}

export async function updateInvoiceStatusAction(
  projectId: string,
  invoiceId: string,
  status: InvoiceStatus
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen de factuurstatus wijzigen.',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('invoices')
    .update({
      status,
      paid_at: status === 'betaald' ? new Date().toISOString() : null,
    })
    .eq('id', invoiceId)
    .eq('project_id', projectId);

  if (error) {
    return { success: false, error: 'Kon factuurstatus niet bijwerken.' };
  }

  revalidateInvoicePaths(projectId);
  return { success: true };
}

export async function payInvoiceDemoAction(
  projectId: string,
  invoiceId: string
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    return { success: false, error: 'U moet ingelogd zijn.' };
  }

  const supabase = await createClient();
  const { data: projectData } = await supabase
    .from('projects')
    .select('id, client_id')
    .eq('id', projectId)
    .maybeSingle();

  const project = projectData as Pick<Project, 'id' | 'client_id'> | null;
  if (!project || project.client_id !== user.id) {
    return {
      success: false,
      error: 'U heeft geen toegang tot deze factuur.',
    };
  }

  const { data: invoiceData } = await supabase
    .from('invoices')
    .select('*')
    .eq('id', invoiceId)
    .eq('project_id', projectId)
    .maybeSingle();

  const invoice = invoiceData as Invoice | null;
  if (!invoice) {
    return { success: false, error: 'Factuur niet gevonden.' };
  }

  if (invoice.status !== 'verzonden' && invoice.status !== 'verlopen') {
    return {
      success: false,
      error: 'Deze factuur staat niet open voor betaling.',
    };
  }

  const paidAt = new Date().toISOString();
  const { error } = await supabase
    .from('invoices')
    .update({
      status: 'betaald',
      paid_at: paidAt,
    })
    .eq('id', invoiceId)
    .eq('project_id', projectId);

  if (error) {
    return {
      success: false,
      error: 'Kon betaling niet verwerken. Probeer het opnieuw.',
    };
  }

  await supabase.from('project_updates').insert({
    project_id: projectId,
    author_id: user.id,
    body: `[Betaling Ontvangen] Factuur ${invoice.invoice_number} is voldaan via iDEAL (Demo).`,
  });

  await triggerNotificationEvent({
    eventKey: `invoice_paid:${invoice.invoice_number}:${getTimestampMinute()}`,
    eventType: 'status_change',
    payload: {
      project_id: projectId,
      invoice_number: invoice.invoice_number,
      amount_eur: invoice.amount_eur,
      paid_by: profile.full_name,
    },
  });

  await logProjectActivity({
    projectId,
    actorId: user.id,
    actionType: 'invoice_paid',
    summary: `Factuur ${invoice.invoice_number} voldaan door ${profile.full_name}.`,
    metadata: {
      invoice_number: invoice.invoice_number,
      amount_eur: invoice.amount_eur,
    },
  });

  revalidateInvoicePaths(projectId);
  return { success: true };
}
