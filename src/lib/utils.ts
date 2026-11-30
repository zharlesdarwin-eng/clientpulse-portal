import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ProjectStatus, UserRole, InvoiceStatus } from '@/types/database';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formatteert getallen naar Nederlandse Euro valutaweergave (€ 1.250,00)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formatteert datums naar Nederlands formaat (bijv. '27 nov 2026')
 */
export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N.n.b.';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Ongeldige datum';
  return new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Formatteert datums inclusief tijdstip (bijv. '27 nov 2026, 14:30')
 */
export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return 'N.n.b.';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Ongeldige datum';
  return new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formatteert bestandsgrootte in bytes naar leesbaar formaat (KB, MB, GB)
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  intake: 'Intake',
  in_voorbereiding: 'In voorbereiding',
  in_uitvoering: 'In uitvoering',
  review: 'Review',
  opgeleverd: 'Opgeleverd',
};

export const PROJECT_STATUS_BADGES: Record<
  ProjectStatus,
  { bg: string; text: string; border: string; dot: string }
> = {
  intake: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    dot: 'bg-indigo-600',
  },
  in_voorbereiding: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-600',
  },
  in_uitvoering: {
    bg: 'bg-cyan-50',
    text: 'text-cyan-800',
    border: 'border-cyan-200',
    dot: 'bg-cyan-600',
  },
  review: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-600',
  },
  opgeleverd: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: 'bg-emerald-600',
  },
};

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Beheerder (Hirschfeld)',
  client: 'Klant',
};

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  concept: 'Concept',
  verzonden: 'Openstaand',
  betaald: 'Betaald',
  verlopen: 'Verlopen',
};

export const INVOICE_STATUS_BADGES: Record<
  InvoiceStatus,
  { bg: string; text: string; border: string; dot: string }
> = {
  concept: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-500',
  },
  verzonden: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-600',
  },
  betaald: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: 'bg-emerald-600',
  },
  verlopen: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    dot: 'bg-red-600',
  },
};
