'use client';

import { useState, useTransition } from 'react';
import { payInvoiceDemoAction } from '@/app/actions/invoices';
import {
  formatCurrency,
  formatDate,
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_BADGES,
} from '@/lib/utils';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Receipt,
  CreditCard,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import type { Invoice } from '@/types/database';

interface InvoiceListProps {
  invoices: Invoice[];
  showPayButton?: boolean;
}

export function InvoiceList({
  invoices,
  showPayButton = true,
}: InvoiceListProps) {
  const [isPending, startTransition] = useTransition();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handlePay = (invoice: Invoice) => {
    setError(null);
    setSuccess(null);
    setPayingId(invoice.id);

    startTransition(async () => {
      const result = await payInvoiceDemoAction(invoice.project_id, invoice.id);
      if (!result.success) {
        setError(result.error || 'Betaling kon niet worden verwerkt.');
      } else {
        setSuccess(
          `Factuur ${invoice.invoice_number} is gemarkeerd als betaald.`
        );
      }
      setPayingId(null);
    });
  };

  if (invoices.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="Nog geen facturen"
        description="Zodra er een termijnfactuur wordt klaargezet voor dit project, verschijnt deze hier."
        className="py-6 px-4"
      />
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {invoices.map((inv) => {
        const badge = INVOICE_STATUS_BADGES[inv.status];
        const canPay =
          showPayButton &&
          (inv.status === 'verzonden' || inv.status === 'verlopen');
        const isPayingThis = isPending && payingId === inv.id;

        return (
          <div
            key={inv.id}
            className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {inv.invoice_number}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[10px] font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                  {INVOICE_STATUS_LABELS[inv.status]}
                </span>
              </div>
              <p className="text-xs text-slate-700">{inv.description}</p>
              <p className="text-[11px] text-slate-500 tabular-nums">
                Vervaldatum: {formatDate(inv.due_date)}
                {inv.paid_at ? ` • Betaald op ${formatDate(inv.paid_at)}` : ''}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                {formatCurrency(Number(inv.amount_eur))}
              </span>

              {canPay && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handlePay(inv)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {isPayingThis ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Verwerken...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Betaal (iDEAL Demo)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
