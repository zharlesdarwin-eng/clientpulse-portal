'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createProjectUpdateAction, type ActionState } from '@/app/actions/projects';
import { formatDateTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { MessageSquare, Send, AlertCircle } from 'lucide-react';
import type { ProjectUpdate, Profile } from '@/types/database';

export type ProjectUpdateWithAuthor = ProjectUpdate & {
  profiles: Pick<Profile, 'id' | 'full_name' | 'company_name' | 'role'> | null;
};

interface UpdateThreadProps {
  projectId: string;
  updates: ProjectUpdateWithAuthor[];
}

const initialState: ActionState = {
  success: false,
};

export function UpdateThread({ projectId, updates }: UpdateThreadProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = createProjectUpdateAction.bind(null, projectId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <div className="space-y-6">
      {/* Nieuw bericht plaatsen */}
      <form ref={formRef} action={formAction} className="space-y-3">
        {state.error && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        <div>
          <label htmlFor="update-body" className="sr-only">
            Bericht plaatsen
          </label>
          <textarea
            id="update-body"
            name="body"
            rows={3}
            required
            minLength={2}
            maxLength={2000}
            placeholder="Schrijf een update, vraag of feedback voor dit project..."
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Direct zichtbaar voor opdrachtgever en projectteam
          </span>
          <Button type="submit" size="sm" isLoading={isPending}>
            <Send className="w-3.5 h-3.5 mr-1.5" />
            <span>Plaats Bericht</span>
          </Button>
        </div>
      </form>

      {/* Berichtenlijst */}
      {updates.length === 0 ? (
        <div className="text-center py-8 px-4 rounded-xl bg-slate-950/40 border border-dashed border-slate-800 text-xs text-slate-400">
          Nog geen updates geplaatst. Plaats hierboven het eerste bericht.
        </div>
      ) : (
        <div className="space-y-3">
          {updates.map((update) => {
            const isAdminAuthor = update.profiles?.role === 'admin';
            const authorName =
              update.profiles?.full_name ||
              update.profiles?.company_name ||
              'Gebruiker';

            return (
              <div
                key={update.id}
                className={`p-4 rounded-xl border space-y-2 ${
                  isAdminAuthor
                    ? 'bg-blue-950/15 border-blue-900/40'
                    : 'bg-slate-950/60 border-slate-800/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare
                      className={`w-3.5 h-3.5 ${
                        isAdminAuthor ? 'text-blue-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-xs font-semibold text-white">
                      {authorName}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        isAdminAuthor
                          ? 'bg-purple-950/80 text-purple-300 border-purple-800/80'
                          : 'bg-slate-900 text-slate-300 border-slate-700'
                      }`}
                    >
                      {isAdminAuthor ? 'Hirschfeld Digital' : 'Klant'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {formatDateTime(update.created_at)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                  {update.body}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
