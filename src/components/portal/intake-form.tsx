'use client';

import { useActionState, useState } from 'react';
import { createProjectIntakeAction, type ActionState } from '@/app/actions/projects';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AlertCircle, Send, Euro, Calendar, CheckCircle2 } from 'lucide-react';

const initialState: ActionState = {
  success: false,
};

export function IntakeForm() {
  const [state, formAction, isPending] = useActionState(
    createProjectIntakeAction,
    initialState
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('2500');
  const [deadline, setDeadline] = useState('');

  const todayIso = new Date().toISOString().split('T')[0];
  const numericBudget = Number(budget) || 0;

  return (
    <form action={formAction} className="space-y-6">
      {state.error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{state.error}</span>
        </div>
      )}

      {/* Sectie 1: Basisgegevens & Doel */}
      <section className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
          <span className="w-6 h-6 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold flex items-center justify-center tabular-nums">
            1
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Basisgegevens &amp; Doelstelling
            </h2>
            <p className="text-xs text-slate-500">
              Geef uw project een herkenbare naam en beschrijf het gewenste resultaat.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="title"
            className="block text-xs font-medium text-slate-700 mb-1.5"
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
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="bijv. Redesign B2B Webshop & ERP Koppeling"
            className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
          {state.fieldErrors?.title && (
            <p className="mt-1.5 text-xs text-red-600">
              {state.fieldErrors.title[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Projectomschrijving &amp; Scope *
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            required
            minLength={20}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Beschrijf de scope, gewenste functionaliteiten, doelgroep en eventuele koppelingen (minimaal 20 tekens)..."
            className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
          {state.fieldErrors?.description && (
            <p className="mt-1.5 text-xs text-red-600">
              {state.fieldErrors.description[0]}
            </p>
          )}
        </div>
      </section>

      {/* Sectie 2: Budget & Planning */}
      <section className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
          <span className="w-6 h-6 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold flex items-center justify-center tabular-nums">
            2
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Budget &amp; Gewenste Planning
            </h2>
            <p className="text-xs text-slate-500">
              Geef een indicatief budget (min. &euro; 250,00) en eventuele streefdatum op.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="budget_eur"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Indicatief Budget (EUR) *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Euro className="w-4 h-4" />
              </div>
              <input
                id="budget_eur"
                name="budget_eur"
                type="number"
                required
                min={250}
                step="50"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="2500"
                className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              Minimaal &euro; 250,00
            </p>
            {state.fieldErrors?.budget_eur && (
              <p className="mt-1 text-xs text-red-600">
                {state.fieldErrors.budget_eur[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="deadline"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Gewenste Opleverdatum (optioneel)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Calendar className="w-4 h-4" />
              </div>
              <input
                id="deadline"
                name="deadline"
                type="date"
                min={todayIso}
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>
            {state.fieldErrors?.deadline && (
              <p className="mt-1.5 text-xs text-red-600">
                {state.fieldErrors.deadline[0]}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Sectie 3: Samenvatting & Verzenden */}
      <section className="p-5 sm:p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
          <span className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center justify-center">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Samenvatting &amp; Indienen
            </h2>
            <p className="text-xs text-slate-500">
              Controleer uw aanvraag voordat u deze indient bij Hirschfeld Digital.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <div className="text-slate-500">Projecttitel</div>
            <div className="mt-0.5 font-semibold text-slate-900 truncate">
              {title.trim() || 'Nog in te vullen'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <div className="text-slate-500">Indicatief Budget</div>
            <div className="mt-0.5 font-semibold text-slate-900 tabular-nums">
              {formatCurrency(numericBudget)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <div className="text-slate-500">Gewenste Deadline</div>
            <div className="mt-0.5 font-semibold text-slate-900 tabular-nums">
              {deadline ? formatDate(deadline) : 'In overleg (N.n.b.)'}
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-600">
            Na verzending krijgt uw aanvraag direct de status{' '}
            <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
              Intake
            </span>
            .
          </p>
          <Button type="submit" isLoading={isPending}>
            <Send className="w-4 h-4 mr-2" />
            <span>Nieuwe project-intake indienen</span>
          </Button>
        </div>
      </section>
    </form>
  );
}
