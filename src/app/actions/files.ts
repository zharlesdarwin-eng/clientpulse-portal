'use server';

import { revalidatePath } from 'next/cache';
import { createClient, getCurrentUserProfile } from '@/lib/supabase/server';
import { logProjectActivity } from '@/lib/activity';
import {
  sanitizeFileName,
  validateFileMetadata,
} from '@/lib/validators/file';
import type { Project, ProjectFile } from '@/types/database';

const STORAGE_BUCKET = 'project-files';
const SIGNED_URL_EXPIRY_SECONDS = 60;

export type FileUploadResult = {
  success: boolean;
  error?: string;
  file?: ProjectFile;
};

export type SignedUrlResult = {
  success: boolean;
  url?: string;
  fileName?: string;
  mimeType?: string;
  error?: string;
};

export type FileDeleteResult = {
  success: boolean;
  error?: string;
};

async function verifyProjectAccess(projectId: string) {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    return { authorized: false as const, error: 'Niet ingelogd.' };
  }

  const supabase = await createClient();
  const { data: project } = await supabase
    .from('projects')
    .select('id, client_id')
    .eq('id', projectId)
    .maybeSingle();

  if (!project) {
    return { authorized: false as const, error: 'Project niet gevonden.' };
  }

  const typedProject = project as Pick<Project, 'id' | 'client_id'>;
  if (profile.role !== 'admin' && typedProject.client_id !== user.id) {
    return {
      authorized: false as const,
      error: 'U heeft geen toegang tot dit project.',
    };
  }

  return { authorized: true as const, user, profile, supabase };
}

/**
 * Uploadt een gevalideerd bestand naar de privé Supabase Storage bucket 'project-files'
 * en slaat de metadata op in 'project_files'.
 */
export async function uploadProjectFileAction(
  projectId: string,
  formData: FormData
): Promise<FileUploadResult> {
  const access = await verifyProjectAccess(projectId);
  if (!access.authorized) {
    return { success: false, error: access.error };
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return { success: false, error: 'Geen geldig bestand geselecteerd.' };
  }

  // Server-side validatie van bestandsgrootte en MIME-type
  const validation = validateFileMetadata({
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  });

  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = `${projectId}/${crypto.randomUUID()}-${safeName}`;
  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);

  const { error: uploadError } = await access.supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, fileBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return {
      success: false,
      error: `Uploaden naar opslag mislukt: ${uploadError.message}`,
    };
  }

  const { data: insertedFile, error: dbError } = await access.supabase
    .from('project_files')
    .insert({
      project_id: projectId,
      uploaded_by: access.user.id,
      file_name: file.name,
      storage_path: storagePath,
      file_size_bytes: file.size,
      mime_type: file.type,
    })
    .select('*')
    .single();

  if (dbError || !insertedFile) {
    // Cleanup bij mislukte DB-insert
    await access.supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    return {
      success: false,
      error: 'Kon bestandsmetadata niet opslaan in de database.',
    };
  }

  await logProjectActivity({
    projectId,
    actorId: access.user.id,
    actionType: 'file_uploaded',
    summary: `Bestand '${file.name}' geüpload door ${access.profile.full_name}.`,
    metadata: { file_name: file.name, file_size_bytes: file.size },
  });

  revalidatePath(`/portal/projects/${projectId}`);
  revalidatePath(`/admin/projects/${projectId}`);

  return {
    success: true,
    file: insertedFile as ProjectFile,
  };
}

/**
 * Genereert een tijdelijke Signed URL (60 seconden geldig) voor beveiligde downloads.
 */
export async function getSignedFileUrlAction(
  projectId: string,
  fileId: string
): Promise<SignedUrlResult> {
  const access = await verifyProjectAccess(projectId);
  if (!access.authorized) {
    return { success: false, error: access.error };
  }

  const { data: fileData, error: fetchError } = await access.supabase
    .from('project_files')
    .select('*')
    .eq('id', fileId)
    .eq('project_id', projectId)
    .maybeSingle();

  if (fetchError || !fileData) {
    return { success: false, error: 'Bestand niet gevonden.' };
  }

  const fileRow = fileData as ProjectFile;

  const { data: signedData, error: signedError } = await access.supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(fileRow.storage_path, SIGNED_URL_EXPIRY_SECONDS, {
      download: fileRow.file_name,
    });

  if (signedError || !signedData?.signedUrl) {
    return {
      success: false,
      error: 'Kon geen tijdelijke downloadlink genereren.',
    };
  }

  return {
    success: true,
    url: signedData.signedUrl,
    fileName: fileRow.file_name,
    mimeType: fileRow.mime_type,
  };
}

/**
 * Genereert een tijdelijke Signed URL (60 seconden geldig) voor inline preview (PDF / afbeelding).
 */
export async function getSignedPreviewUrlAction(
  projectId: string,
  fileId: string
): Promise<SignedUrlResult> {
  const access = await verifyProjectAccess(projectId);
  if (!access.authorized) {
    return { success: false, error: access.error };
  }

  const { data: fileData, error: fetchError } = await access.supabase
    .from('project_files')
    .select('*')
    .eq('id', fileId)
    .eq('project_id', projectId)
    .maybeSingle();

  if (fetchError || !fileData) {
    return { success: false, error: 'Bestand niet gevonden.' };
  }

  const fileRow = fileData as ProjectFile;

  const { data: signedData, error: signedError } = await access.supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(fileRow.storage_path, SIGNED_URL_EXPIRY_SECONDS);

  if (signedError || !signedData?.signedUrl) {
    return {
      success: false,
      error: 'Kon geen tijdelijke previewlink genereren.',
    };
  }

  return {
    success: true,
    url: signedData.signedUrl,
    fileName: fileRow.file_name,
    mimeType: fileRow.mime_type,
  };
}

/**
 * Verwijdert een bestand uit zowel Supabase Storage als de project_files tabel.
 * Klanten mogen alleen zelf geüploade bestanden verwijderen; admins mogen alle bestanden verwijderen.
 */
export async function deleteProjectFileAction(
  projectId: string,
  fileId: string
): Promise<FileDeleteResult> {
  const access = await verifyProjectAccess(projectId);
  if (!access.authorized) {
    return { success: false, error: access.error };
  }

  const { data: fileData, error: fetchError } = await access.supabase
    .from('project_files')
    .select('*')
    .eq('id', fileId)
    .eq('project_id', projectId)
    .maybeSingle();

  if (fetchError || !fileData) {
    return { success: false, error: 'Bestand niet gevonden.' };
  }

  const fileRow = fileData as ProjectFile;
  if (
    access.profile.role !== 'admin' &&
    fileRow.uploaded_by !== access.user.id
  ) {
    return {
      success: false,
      error: 'U kunt alleen bestanden verwijderen die u zelf heeft geüpload.',
    };
  }

  const { error: storageError } = await access.supabase.storage
    .from(STORAGE_BUCKET)
    .remove([fileRow.storage_path]);

  if (storageError) {
    return {
      success: false,
      error: `Kon bestand niet uit opslag verwijderen: ${storageError.message}`,
    };
  }

  const { error: dbError } = await access.supabase
    .from('project_files')
    .delete()
    .eq('id', fileId)
    .eq('project_id', projectId);

  if (dbError) {
    return {
      success: false,
      error: 'Bestand verwijderd uit opslag, maar metadata kon niet worden verwijderd.',
    };
  }

  await logProjectActivity({
    projectId,
    actorId: access.user.id,
    actionType: 'file_deleted',
    summary: `Bestand '${fileRow.file_name}' verwijderd door ${access.profile.full_name}.`,
    metadata: { file_name: fileRow.file_name },
  });

  revalidatePath(`/portal/projects/${projectId}`);
  revalidatePath(`/admin/projects/${projectId}`);

  return { success: true };
}
