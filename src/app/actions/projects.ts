'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import {
  triggerNotificationEvent,
  getTimestampMinute,
} from '@/lib/notifications';
import {
  projectIntakeSchema,
  projectStatusUpdateSchema,
  projectUpdateMessageSchema,
  milestoneCreateSchema,
} from '@/lib/validators/project';
import type { Project, Milestone } from '@/types/database';

export type ActionState = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function revalidateProjectPaths(projectId: string) {
  revalidatePath('/portal');
  revalidatePath('/admin');
  revalidatePath(`/portal/projects/${projectId}`);
  revalidatePath(`/admin/projects/${projectId}`);
}

/**
 * Klant-intake: maakt een nieuw project aan met status 'intake' en verwijst door.
 */
export async function createProjectIntakeAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { user } = await getCurrentUserProfile();
  if (!user) {
    redirect('/login');
  }

  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    budget_eur: formData.get('budget_eur'),
    deadline: formData.get('deadline'),
  };

  const parsed = projectIntakeSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      error: 'Controleer de gemarkeerde velden en probeer het opnieuw.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('projects')
    .insert({
      client_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      budget_eur: parsed.data.budget_eur,
      deadline: parsed.data.deadline,
      status: 'intake',
    })
    .select('id')
    .single();

  if (error || !data) {
    return {
      success: false,
      error:
        error?.message ||
        'Kon het project niet aanmaken. Probeer het later opnieuw.',
    };
  }

  const projectId = (data as Pick<Project, 'id'>).id;

  await triggerNotificationEvent({
    eventKey: `intake_created:${projectId}:${getTimestampMinute()}`,
    eventType: 'intake_created',
    payload: {
      project_id: projectId,
      title: parsed.data.title,
      budget_eur: parsed.data.budget_eur,
      deadline: parsed.data.deadline,
      client_id: user.id,
      client_email: user.email ?? null,
    },
  });

  revalidatePath('/portal');
  revalidatePath('/admin');
  redirect(`/portal/projects/${projectId}`);
}

/**
 * Plaatst een nieuw bericht / update in een project-thread (klant of admin).
 */
export async function createProjectUpdateAction(
  projectId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    return {
      success: false,
      error: 'U moet ingelogd zijn om een reactie te plaatsen.',
    };
  }

  const parsed = projectUpdateMessageSchema.safeParse({
    body: formData.get('body'),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.flatten().fieldErrors.body?.[0] || 'Ongeldig bericht.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();

  const { data: project } = await supabase
    .from('projects')
    .select('id, client_id')
    .eq('id', projectId)
    .maybeSingle();

  if (!project) {
    return { success: false, error: 'Project niet gevonden.' };
  }

  const typedProject = project as Pick<Project, 'id' | 'client_id'>;
  if (profile.role !== 'admin' && typedProject.client_id !== user.id) {
    return { success: false, error: 'Geen toegang tot dit project.' };
  }

  const { data: insertedUpdate, error } = await supabase
    .from('project_updates')
    .insert({
      project_id: projectId,
      author_id: user.id,
      body: parsed.data.body,
    })
    .select('id')
    .single();

  if (error) {
    return {
      success: false,
      error: 'Fout bij het plaatsen van de update. Probeer het opnieuw.',
    };
  }

  const updateId =
    (insertedUpdate as { id: string } | null)?.id ?? getTimestampMinute();

  await triggerNotificationEvent({
    eventKey: `new_message:${projectId}:${updateId}`,
    eventType: 'new_message',
    payload: {
      project_id: projectId,
      update_id: updateId,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: profile.role,
      excerpt: parsed.data.body.slice(0, 140),
    },
  });

  revalidateProjectPaths(projectId);
  return { success: true };
}

/**
 * Klant Sign-off: goedkeuren van intake, goedkeuren van review of aanvragen van revisie.
 */
export async function clientSignOffProjectAction(
  projectId: string,
  decision: 'approve_intake' | 'approve_review' | 'request_revision',
  note?: string
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    return { success: false, error: 'U moet ingelogd zijn.' };
  }

  const supabase = await createClient();
  const { data: projectData } = await supabase
    .from('projects')
    .select('id, client_id, status, title')
    .eq('id', projectId)
    .maybeSingle();

  if (!projectData) {
    return { success: false, error: 'Project niet gevonden.' };
  }

  const project = projectData as Pick<
    Project,
    'id' | 'client_id' | 'status' | 'title'
  >;

  if (project.client_id !== user.id) {
    return {
      success: false,
      error: 'Alleen de opdrachtgever kan dit project goedkeuren.',
    };
  }

  let nextStatus: Project['status'];
  let auditMessage: string;

  if (decision === 'approve_intake') {
    if (project.status !== 'intake') {
      return {
        success: false,
        error: 'Dit project bevindt zich niet meer in de intake-fase.',
      };
    }
    nextStatus = 'in_voorbereiding';
    auditMessage =
      '[Akkoord Intake] Opdrachtgever heeft akkoord gegeven op de scope en planning. Status gewijzigd naar In voorbereiding.';
  } else if (decision === 'approve_review') {
    if (project.status !== 'review') {
      return {
        success: false,
        error: 'Dit project staat momenteel niet in review.',
      };
    }
    nextStatus = 'opgeleverd';
    auditMessage =
      '[Akkoord Oplevering] Opdrachtgever heeft de oplevering goedgekeurd voor livegang. Status gewijzigd naar Opgeleverd.';
  } else {
    if (project.status !== 'review') {
      return {
        success: false,
        error: 'Revisies kunnen alleen worden aangevraagd tijdens de review-fase.',
      };
    }
    const trimmedNote = note?.trim() ?? '';
    if (trimmedNote.length < 5) {
      return {
        success: false,
        error:
          'Geef een duidelijke toelichting van minimaal 5 tekens voor de revisie.',
      };
    }
    nextStatus = 'in_uitvoering';
    auditMessage = `[Revisieverzoek] ${trimmedNote}`;
  }

  const { error: updateError } = await supabase
    .from('projects')
    .update({
      status: nextStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId);

  if (updateError) {
    return {
      success: false,
      error: 'Kon de projectstatus niet bijwerken.',
    };
  }

  await supabase.from('project_updates').insert({
    project_id: projectId,
    author_id: user.id,
    body: auditMessage,
  });

  await triggerNotificationEvent({
    eventKey: `status_change:${projectId}:${nextStatus}:${getTimestampMinute()}`,
    eventType: 'status_change',
    payload: {
      project_id: projectId,
      project_title: project.title,
      new_status: nextStatus,
      decision,
      client_name: profile.full_name,
    },
  });

  revalidateProjectPaths(projectId);
  return { success: true };
}

/**
 * Admin: wijzigt de status van een project.
 */
export async function updateProjectStatusAction(
  projectId: string,
  newStatus: string
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen de projectstatus wijzigen.',
    };
  }

  const parsed = projectStatusUpdateSchema.safeParse({ status: newStatus });
  if (!parsed.success) {
    return { success: false, error: 'Ongeldige projectstatus.' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('projects')
    .update({
      status: parsed.data.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId);

  if (error) {
    return { success: false, error: 'Kon de projectstatus niet bijwerken.' };
  }

  await triggerNotificationEvent({
    eventKey: `status_change:${projectId}:${parsed.data.status}:${getTimestampMinute()}`,
    eventType: 'status_change',
    payload: {
      project_id: projectId,
      new_status: parsed.data.status,
      updated_by: user.id,
      updated_by_name: profile.full_name,
    },
  });

  revalidateProjectPaths(projectId);
  return { success: true };
}

/**
 * Admin: voegt een nieuwe milestone toe aan een project.
 */
export async function createMilestoneAction(
  projectId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen milestones toevoegen.',
    };
  }

  const supabase = await createClient();

  const { data: existingMilestones } = await supabase
    .from('milestones')
    .select('sort_order')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: false })
    .limit(1);

  const nextSortOrder =
    existingMilestones && existingMilestones.length > 0
      ? (existingMilestones[0] as Pick<Milestone, 'sort_order'>).sort_order + 1
      : 0;

  const rawSortOrder = formData.get('sort_order');
  const parsed = milestoneCreateSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    due_date: formData.get('due_date'),
    sort_order:
      rawSortOrder !== null && rawSortOrder !== ''
        ? rawSortOrder
        : nextSortOrder,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: 'Controleer de invoer voor de milestone.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { error } = await supabase.from('milestones').insert({
    project_id: projectId,
    title: parsed.data.title,
    description: parsed.data.description,
    due_date: parsed.data.due_date,
    sort_order: parsed.data.sort_order,
  });

  if (error) {
    return { success: false, error: 'Kon de milestone niet opslaan.' };
  }

  revalidateProjectPaths(projectId);
  return { success: true };
}

/**
 * Admin: markeert een milestone als voltooid of zet deze weer open.
 */
export async function toggleMilestoneCompletionAction(
  projectId: string,
  milestoneId: string,
  completed: boolean
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen milestones afvinken.',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('milestones')
    .update({
      completed_at: completed ? new Date().toISOString() : null,
    })
    .eq('id', milestoneId)
    .eq('project_id', projectId);

  if (error) {
    return { success: false, error: 'Kon milestone status niet wijzigen.' };
  }

  revalidateProjectPaths(projectId);
  return { success: true };
}

/**
 * Admin: herordent milestones door sort_order te wisselen met boven- of onderliggende milestone.
 */
export async function reorderMilestoneAction(
  projectId: string,
  milestoneId: string,
  direction: 'up' | 'down'
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen milestones herordenen.',
    };
  }

  const supabase = await createClient();
  const { data: milestonesData, error: fetchError } = await supabase
    .from('milestones')
    .select('id, sort_order, created_at')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (fetchError || !milestonesData) {
    return { success: false, error: 'Kon milestones niet ophalen.' };
  }

  const list = milestonesData as Array<
    Pick<Milestone, 'id' | 'sort_order' | 'created_at'>
  >;
  const currentIndex = list.findIndex((m) => m.id === milestoneId);
  if (currentIndex === -1) {
    return { success: false, error: 'Milestone niet gevonden.' };
  }

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= list.length) {
    return { success: true };
  }

  const reordered = [...list];
  const [moved] = reordered.splice(currentIndex, 1);
  reordered.splice(targetIndex, 0, moved);

  const updates = reordered.map((item, idx) =>
    supabase
      .from('milestones')
      .update({ sort_order: idx })
      .eq('id', item.id)
      .eq('project_id', projectId)
  );

  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    return {
      success: false,
      error: 'Fout bij het herordenen van milestones.',
    };
  }

  revalidateProjectPaths(projectId);
  return { success: true };
}

/**
 * Admin: verwijdert een milestone.
 */
export async function deleteMilestoneAction(
  projectId: string,
  milestoneId: string
): Promise<ActionState> {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile || profile.role !== 'admin') {
    return {
      success: false,
      error: 'Alleen beheerders mogen milestones verwijderen.',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('milestones')
    .delete()
    .eq('id', milestoneId)
    .eq('project_id', projectId);

  if (error) {
    return { success: false, error: 'Kon milestone niet verwijderen.' };
  }

  revalidateProjectPaths(projectId);
  return { success: true };
}
