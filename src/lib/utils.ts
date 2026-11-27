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
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  in_voorbereiding: {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  in_uitvoering: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
  },
  review: {
    bg: 'bg-purple-50',
    text: 'text-purple-800',
    border: 'border-purple-200',
    dot: 'bg-purple-500',
  },
  opgeleverd: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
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
    bg: 'bg-slate-800',
    text: 'text-slate-300',
    border: 'border-slate-700',
    dot: 'bg-slate-400',
  },
  verzonden: {
    bg: 'bg-amber-950/70',
    text: 'text-amber-300',
    border: 'border-amber-800/80',
    dot: 'bg-amber-400',
  },
  betaald: {
    bg: 'bg-emerald-950/70',
    text: 'text-emerald-300',
    border: 'border-emerald-800/80',
    dot: 'bg-emerald-400',
  },
  verlopen: {
    bg: 'bg-red-950/70',
    text: 'text-red-300',
    border: 'border-red-800/80',
    dot: 'bg-red-400',
  },
};
