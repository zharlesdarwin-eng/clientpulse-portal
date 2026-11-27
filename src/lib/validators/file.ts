import { z } from 'zod';

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/zip',
  'application/x-zip-compressed',
] as const;

export const ALLOWED_FILE_EXTENSIONS = [
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.zip',
] as const;

export const ALLOWED_ACCEPT_ATTRIBUTE =
  '.pdf,.png,.jpg,.jpeg,.webp,.zip,application/pdf,image/png,image/jpeg,image/webp,application/zip';

export const fileUploadSchema = z.object({
  fileName: z.string().trim().min(1, 'Bestandsnaam is verplicht').max(255),
  fileSize: z
    .number({ invalid_type_error: 'Ongeldige bestandsgrootte' })
    .int()
    .positive('Bestand mag niet leeg zijn')
    .max(MAX_FILE_SIZE_BYTES, 'Bestand is te groot. Maximale grootte is 15 MB.'),
  mimeType: z
    .string()
    .refine(
      (val) =>
        ALLOWED_MIME_TYPES.includes(val as (typeof ALLOWED_MIME_TYPES)[number]),
      {
        message:
          'Bestandstype wordt niet ondersteund. Toegestaan: PDF, PNG, JPG, WEBP en ZIP.',
      }
    ),
});

export type FileUploadInput = z.infer<typeof fileUploadSchema>;

/**
 * Normaliseert een bestandsnaam naar een veilig padsegment zonder speciale tekens.
 */
export function sanitizeFileName(fileName: string): string {
  const parts = fileName.trim().split('.');
  const ext = parts.length > 1 ? `.${parts.pop()?.toLowerCase() ?? ''}` : '';
  const base = parts
    .join('.')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  return `${base || 'bestand'}${ext.replace(/[^a-z0-9.]/g, '')}`;
}

/**
 * Server-side & gedeelde validatie op bestandsmetadata.
 */
export function validateFileMetadata(input: {
  fileName: string;
  fileSize: number;
  mimeType: string;
}): { valid: boolean; error?: string } {
  const result = fileUploadSchema.safeParse(input);
  if (!result.success) {
    const firstError =
      Object.values(result.error.flatten().fieldErrors).flat()[0] ||
      'Ongeldig bestand.';
    return { valid: false, error: firstError };
  }

  const lowerName = input.fileName.toLowerCase();
  const hasAllowedExt = ALLOWED_FILE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  if (!hasAllowedExt) {
    return {
      valid: false,
      error:
        'Bestandsextensie wordt niet ondersteund. Gebruik .pdf, .png, .jpg, .webp of .zip.',
    };
  }

  return { valid: true };
}

/**
 * Client-side validatie voor een File-object uit een input of dropzone.
 */
export function validateClientFile(file: File): {
  valid: boolean;
  error?: string;
} {
  return validateFileMetadata({
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  });
}
