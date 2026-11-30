'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import {
  createInvoiceAction,
  updateInvoiceStatusAction,
} from '@/app/actions/invoices';
import type { ActionState } from '@/app/actions/projects';
import {
  formatCurrency,
  formatDate,
  INVOICE_STATUS_LABELS,
} from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Plus, Receipt, AlertCircle, Loader2 } from 'lucide-react';
import type { Invoice, InvoiceStatus } from '@/types/database';

interface InvoiceManagerProps {
  projectId: string;
  invoices: Invoice[];
}

const initialState: ActionState = { success: false };

export function InvoiceManager({ projectId, invoices }: InvoiceManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = createInvoiceAction.bind(null, projectId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const [isUpdating, startUpdateTransition] = useTransition();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setIsOpen(false);
    }
  }, [state]);

  const handleStatusChange = (invoiceId: string, nextStatus: InvoiceStatus) => {
    setUpdatingId(invoiceId);
    startUpdateTransition(async () => {
      await updateInvoiceStatusAction(projectId, invoiceId, nextStatus);
      setUpdatingId(null);
    });
  };

  const suggestedNumber = `HD-${new Date().getFullYear()}-${String(
    Math.floor(100 + Math.random() * 899)
  )}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          <Receipt className="w-5 h-5 text-emerald-600" />
          <span>Facturatie &amp; Termijnen</span>
        </h2>
        {!isOpen && (
          <Button size="sm" onClick={() => setIsOpen(true)}>
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Nieuwe Factuur
          </Button>
        )}
      </div>

      {isOpen && (
        <form
          ref={formRef}
          action={formAction}
          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
        >
          {state.error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Factuurnummer *
              </label>
              <input
                name="invoice_number"
                type="text"
                required
                defaultValue={suggestedNumber}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bedrag (EUR) *
              </label>
              <input
                name="amount_eur"
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="2500.00"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Omschrijving *
            </label>
            <input
              name="description"
              type="text"
              required
              minLength={5}
              placeholder="bijv. Aanbetaling 50% — Development & Design"
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Vervaldatum
            </label>
            <input
              name="due_date"
              type="date"
              className="w-full sm:w-52 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Button size="sm" type="submit" isLoading={isPending}>
              Factuur Aanmaken
            </Button>
            <Button
              size="sm"
              variant="outline"
              type="button"
              disabled={isPending}
              onClick={() => setIsOpen(false)}
            >
              Annuleren
            </Button>
          </div>
        </form>
      )}

      {invoices.length === 0 ? (
        <p className="text-xs text-slate-500">
          Nog geen facturen aangemaakt voor dit project.
        </p>
      ) : (
        <div className="space-y-2.5">
          {invoices.map((inv) => (
            <div
              key={inv.id}
              className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-mono text-xs font-semibold text-slate-900">
                    {inv.invoice_number}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {formatCurrency(Number(inv.amount_eur))}
                  </span>
                </div>
                <p className="text-xs text-slate-600 truncate mt-0.5">
                  {inv.description}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
                  Vervaldatum: {formatDate(inv.due_date)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={inv.status}
                  disabled={isUpdating && updatingId === inv.id}
                  onChange={(e) =>
                    handleStatusChange(inv.id, e.target.value as InvoiceStatus)
                  }
                  aria-label="Factuurstatus wijzigen"
                  className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 cursor-pointer"
                >
                  {Object.entries(INVOICE_STATUS_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
                {isUpdating && updatingId === inv.id && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
