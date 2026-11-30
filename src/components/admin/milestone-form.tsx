'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { createMilestoneAction, type ActionState } from '@/app/actions/projects';
import { Button } from '@/components/ui/button';
import { Plus, AlertCircle } from 'lucide-react';

interface MilestoneFormProps {
  projectId: string;
  nextSortOrder: number;
}

const initialState: ActionState = {
  success: false,
};

export function MilestoneForm({ projectId, nextSortOrder }: MilestoneFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = createMilestoneAction.bind(null, projectId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setIsOpen(false);
    }
  }, [state]);

  if (!isOpen) {
    return (
      <Button size="sm" onClick={() => setIsOpen(true)}>
        <Plus className="w-4 h-4 mr-1.5" />
        Milestone Toevoegen
      </Button>
    );
  }

  return (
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label
            htmlFor="milestone-title"
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Titel *
          </label>
          <input
            id="milestone-title"
            name="title"
            type="text"
            required
            minLength={2}
            placeholder="bijv. Wireframes & UX Concept"
            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
          {state.fieldErrors?.title && (
            <p className="mt-1 text-[11px] text-red-600">
              {state.fieldErrors.title[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="milestone-sort"
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Volgorde
          </label>
          <input
            id="milestone-sort"
            name="sort_order"
            type="number"
            min={0}
            defaultValue={nextSortOrder}
            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="milestone-description"
          className="block text-xs font-medium text-slate-700 mb-1"
        >
          Omschrijving
        </label>
        <textarea
          id="milestone-description"
          name="description"
          rows={2}
          placeholder="Details over de oplevering of scope..."
          className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
        />
      </div>

      <div>
        <label
          htmlFor="milestone-due-date"
          className="block text-xs font-medium text-slate-700 mb-1"
        >
          Vervaldatum (optioneel)
        </label>
        <input
          id="milestone-due-date"
          name="due_date"
          type="date"
          className="w-full sm:w-56 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
        />
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button size="sm" type="submit" isLoading={isPending}>
          Opslaan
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
  );
}
