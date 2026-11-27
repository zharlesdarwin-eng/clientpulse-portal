'use client';

import { useRef, useState, useTransition } from 'react';
import {
  uploadProjectFileAction,
  getSignedFileUrlAction,
  getSignedPreviewUrlAction,
  deleteProjectFileAction,
} from '@/app/actions/files';
import {
  ALLOWED_ACCEPT_ATTRIBUTE,
  validateClientFile,
} from '@/lib/validators/file';
import { formatBytes, formatDateTime } from '@/lib/utils';
import { EmptyState } from '@/components/ui/empty-state';
import {
  FileText,
  Download,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  FolderOpen,
  Eye,
  Trash2,
  X,
} from 'lucide-react';
import type { ProjectFile } from '@/types/database';

interface FileVaultProps {
  projectId: string;
  files: ProjectFile[];
  currentUserId?: string;
  isAdmin?: boolean;
}

const PREVIEWABLE_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export function FileVault({
  projectId,
  files,
  currentUserId,
  isAdmin = false,
}: FileVaultProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, startUploadTransition] = useTransition();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewModal, setPreviewModal] = useState<{
    url: string;
    fileName: string;
    mimeType: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(null);

    const validation = validateClientFile(file);
    if (!validation.valid) {
      setError(validation.error || 'Ongeldig bestand.');
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    startUploadTransition(async () => {
      const result = await uploadProjectFileAction(projectId, formData);
      if (!result.success) {
        setError(result.error || 'Uploaden is mislukt.');
      } else {
        setSuccess(`Bestand '${file.name}' is veilig opgeslagen in de kluis.`);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    });
  };

  const handleDownload = async (file: ProjectFile) => {
    setError(null);
    setDownloadingId(file.id);

    try {
      const result = await getSignedFileUrlAction(projectId, file.id);
      if (!result.success || !result.url) {
        setError(result.error || 'Kon geen tijdelijke downloadlink ophalen.');
        return;
      }

      const link = document.createElement('a');
      link.href = result.url;
      link.download = result.fileName || file.file_name;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setError('Er ging iets mis bij het downloaden van het bestand.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePreview = async (file: ProjectFile) => {
    setError(null);
    setPreviewingId(file.id);

    try {
      const result = await getSignedPreviewUrlAction(projectId, file.id);
      if (!result.success || !result.url) {
        setError(result.error || 'Kon geen preview openen.');
        return;
      }
      setPreviewModal({
        url: result.url,
        fileName: result.fileName || file.file_name,
        mimeType: result.mimeType || file.mime_type,
      });
    } catch {
      setError('Er ging iets mis bij het laden van de preview.');
    } finally {
      setPreviewingId(null);
    }
  };

  const handleDelete = async (file: ProjectFile) => {
    setError(null);
    setSuccess(null);
    setDeletingId(file.id);

    try {
      const result = await deleteProjectFileAction(projectId, file.id);
      if (!result.success) {
        setError(result.error || 'Kon bestand niet verwijderen.');
      } else {
        setSuccess(`Bestand '${file.file_name}' is verwijderd.`);
      }
    } catch {
      setError('Er ging iets mis bij het verwijderen van het bestand.');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_ACCEPT_ATTRIBUTE}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Upload dropzone header */}
      <div className="p-4 rounded-xl bg-slate-950/60 border border-dashed border-slate-700/80 flex flex-col items-center text-center gap-2">
        <button
          type="button"
          disabled={isUploading}
          onClick={triggerFilePicker}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 transition-all disabled:opacity-50 cursor-pointer"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Bezig met uploaden...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              <span>Bestand Uploaden</span>
            </>
          )}
        </button>
        <p className="text-[11px] text-slate-400">
          PDF, PNG, JPG, WEBP of ZIP (max. 15 MB)
        </p>
        <div className="inline-flex items-center gap-1 text-[10px] text-emerald-400/90">
          <ShieldCheck className="w-3 h-3" />
          <span>Privé opslag met tijdelijke 60s downloadlinks</span>
        </div>
      </div>

      {/* Meldingen */}
      {error && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {/* Bestandenlijst of EmptyState */}
      {files.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Nog geen bestanden"
          description="Upload hier veilige documenten, ontwerpen of assets voor dit project."
          ctaLabel="Eerste Bestand Uploaden"
          onCtaClick={triggerFilePicker}
          className="py-6 px-4"
        />
      ) : (
        <div className="space-y-2">
          {files.map((file) => {
            const isDownloading = downloadingId === file.id;
            const isPreviewing = previewingId === file.id;
            const isDeleting = deletingId === file.id;
            const canPreview = PREVIEWABLE_MIME_TYPES.has(file.mime_type);
            const canDelete =
              isAdmin || (currentUserId && file.uploaded_by === currentUserId);

            return (
              <div
                key={file.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p
                        className="text-xs font-medium text-white truncate"
                        title={file.file_name}
                      >
                        {file.file_name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {formatBytes(file.file_size_bytes)} &bull;{' '}
                        {formatDateTime(file.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {canPreview && (
                      <button
                        type="button"
                        disabled={isPreviewing}
                        onClick={() => handlePreview(file)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                        title="Voorbeeld bekijken"
                      >
                        {isPreviewing ? (
                          <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleDownload(file)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                      title="Veilig downloaden (Signed URL)"
                    >
                      {isDownloading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                    </button>

                    {canDelete && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() =>
                          setConfirmDeleteId(
                            confirmDeleteId === file.id ? null : file.id
                          )
                        }
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                        title="Bestand verwijderen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {confirmDeleteId === file.id && (
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-red-300">Definitief verwijderen?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDelete(file)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {isDeleting ? 'Bezig...' : 'Bevestigen'}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      >
                        Annuleren
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewModal(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="text-sm font-semibold text-white truncate">
                  {previewModal.fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Sluit preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 bg-slate-950 overflow-auto flex items-center justify-center p-4 min-h-[420px]">
              {previewModal.mimeType === 'application/pdf' ? (
                <iframe
                  src={previewModal.url}
                  title={previewModal.fileName}
                  className="w-full h-[72vh] rounded-lg border border-slate-800 bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewModal.url}
                  alt={previewModal.fileName}
                  className="max-w-full max-h-[72vh] object-contain rounded-lg"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
