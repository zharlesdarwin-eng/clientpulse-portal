'use client';

import { useActionState } from 'react';
import { createProjectIntakeAction, type ActionState } from '@/app/actions/projects';
import { Button } from '@/components/ui/button';
import { AlertCircle, Send, Euro, Calendar } from 'lucide-react';

const initialState: ActionState = {
  success: false,
};

export function IntakeForm() {
  const [state, formAction, isPending] = useActionState(
    createProjectIntakeAction,
    initialState
  );

  // Vandaag in YYYY-MM-DD formaat voor het min-attribuut van de date picker
  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <form action={formAction} className="mt-6 space-y-5">
      {state.error && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="title"
          className="block text-xs font-medium text-slate-300 mb-1.5"
        >
          Projecttitel *
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          minLength={5}
          maxLength={100}
          placeholder="bijv. Redesign B2B Webshop & ERP Koppeling"
          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {state.fieldErrors?.title && (
          <p className="mt-1.5 text-xs text-red-400">{state.fieldErrors.title[0]}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-xs font-medium text-slate-300 mb-1.5"
        >
          Projectomschrijving &amp; Doelstellingen *
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          required
          minLength={20}
          placeholder="Beschrijf de scope, gewenste functionaliteiten, doelgroep en eventuele koppelingen (minimaal 20 tekens)..."
          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {state.fieldErrors?.description && (
          <p className="mt-1.5 text-xs text-red-400">
            {state.fieldErrors.description[0]}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="budget_eur"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Indicatief Budget (EUR) *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Euro className="w-4 h-4" />
            </div>
            <input
              id="budget_eur"
              name="budget_eur"
              type="number"
              required
              min={250}
              step="50"
              defaultValue={2500}
              placeholder="2500"
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Minimaal &euro; 250,00</p>
          {state.fieldErrors?.budget_eur && (
            <p className="mt-1 text-xs text-red-400">
              {state.fieldErrors.budget_eur[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="deadline"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Gewenste Opleverdatum (optioneel)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <Calendar className="w-4 h-4" />
            </div>
            <input
              id="deadline"
              name="deadline"
              type="date"
              min={todayIso}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {state.fieldErrors?.deadline && (
            <p className="mt-1.5 text-xs text-red-400">
              {state.fieldErrors.deadline[0]}
            </p>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          Na verzending krijgt uw aanvraag direct de status <strong className="text-amber-400">Intake</strong>.
        </p>
        <Button type="submit" isLoading={isPending}>
          <Send className="w-4 h-4 mr-2" />
          <span>Aanvraag Verzenden</span>
        </Button>
      </div>
    </form>
  );
}
