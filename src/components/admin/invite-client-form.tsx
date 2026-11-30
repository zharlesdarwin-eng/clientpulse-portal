'use client';

import { useActionState, useEffect, useRef } from 'react';
import { inviteClientAction } from '@/app/actions/clients';
import type { ActionState } from '@/app/actions/projects';
import { Button } from '@/components/ui/button';
import { UserPlus, AlertCircle, CheckCircle2, Mail } from 'lucide-react';

const initialState: ActionState = { success: false };

export function InviteClientForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    inviteClientAction,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="p-6 rounded-xl bg-white border border-slate-200 space-y-4"
    >
      <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
        <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
          <UserPlus className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Nieuwe Klant Uitnodigen
          </h2>
          <p className="text-xs text-slate-600">
            Verstuur direct een uitnodiging per e-mail met vooringevuld bedrijfsprofiel.
          </p>
        </div>
      </div>

      {state.error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>Uitnodiging succesvol verstuurd naar de opdrachtgever.</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="invite-email"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Zakelijk E-mailadres *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-3.5 h-3.5" />
            </div>
            <input
              id="invite-email"
              name="email"
              type="email"
              required
              placeholder="contact@bedrijf.nl"
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>
          {state.fieldErrors?.email && (
            <p className="mt-1 text-[11px] text-red-600">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="invite-name"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Contactpersoon *
          </label>
          <input
            id="invite-name"
            name="full_name"
            type="text"
            required
            minLength={2}
            placeholder="bijv. Lisa de Vries"
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
          {state.fieldErrors?.full_name && (
            <p className="mt-1 text-[11px] text-red-600">
              {state.fieldErrors.full_name[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="invite-company"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Bedrijfsnaam *
          </label>
          <input
            id="invite-company"
            name="company_name"
            type="text"
            required
            minLength={2}
            placeholder="bijv. Studio Noord B.V."
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
          {state.fieldErrors?.company_name && (
            <p className="mt-1 text-[11px] text-red-600">
              {state.fieldErrors.company_name[0]}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="sm" isLoading={isPending}>
          <UserPlus className="w-3.5 h-3.5 mr-1.5" />
          <span>Uitnodiging Versturen</span>
        </Button>
      </div>
    </form>
  );
}
