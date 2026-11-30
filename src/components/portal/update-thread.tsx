'use client';

import {
  useActionState,
  useEffect,
  useOptimistic,
  useRef,
  type ReactNode,
} from 'react';
import {
  createProjectUpdateAction,
  type ActionState,
} from '@/app/actions/projects';
import { formatDateTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { MessageSquare, Send, AlertCircle, Clock } from 'lucide-react';
import type { ProjectUpdate, Profile } from '@/types/database';

export type ProjectUpdateWithAuthor = ProjectUpdate & {
  profiles: Pick<Profile, 'id' | 'full_name' | 'company_name' | 'role'> | null;
  pending?: boolean;
};

interface UpdateThreadProps {
  projectId: string;
  updates: ProjectUpdateWithAuthor[];
}

const initialState: ActionState = {
  success: false,
};

function renderInlineTokens(text: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)]+)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={keyIdx++} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={keyIdx++}
          className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[11px] text-blue-700"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      parts.push(
        <a
          key={keyIdx++}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 hover:text-blue-800 underline underline-offset-2 break-all"
        >
          {token}
        </a>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function renderFormattedBody(body: string): ReactNode {
  const lines = body.split(/\r?\n/);
  return (
    <div className="space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-700 shrink-0" />
              <span>{renderInlineTokens(trimmed.slice(2))}</span>
            </div>
          );
        }
        if (trimmed === '') {
          return <div key={i} className="h-1.5" />;
        }
        return <p key={i}>{renderInlineTokens(line)}</p>;
      })}
    </div>
  );
}

export function UpdateThread({ projectId, updates }: UpdateThreadProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const boundAction = createProjectUpdateAction.bind(null, projectId);

  const [optimisticUpdates, addOptimisticUpdate] = useOptimistic(
    updates,
    (current: ProjectUpdateWithAuthor[], newBody: string) => [
      {
        id: `optimistic-${Date.now()}`,
        project_id: projectId,
        author_id: 'self',
        body: newBody,
        created_at: new Date().toISOString(),
        profiles: null,
        pending: true,
      },
      ...current,
    ]
  );

  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionState, formData: FormData) => {
      const body = String(formData.get('body') ?? '').trim();
      if (body.length >= 2) {
        addOptimisticUpdate(body);
      }
      return await boundAction(prevState, formData);
    },
    initialState
  );

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <div className="space-y-6">
      <form ref={formRef} action={formAction} className="space-y-3">
        {state.error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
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
            placeholder="Schrijf een update, vraag of feedback... (Ondersteunt **vet**, `code`, - lijstjes en links)"
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500">
            Direct zichtbaar voor opdrachtgever en projectteam
          </span>
          <Button type="submit" size="sm" isLoading={isPending}>
            <Send className="w-3.5 h-3.5 mr-1.5" />
            <span>Plaats Bericht</span>
          </Button>
        </div>
      </form>

      {optimisticUpdates.length === 0 ? (
        <div className="text-center py-8 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
          Nog geen updates geplaatst. Plaats hierboven het eerste bericht.
        </div>
      ) : (
        <div className="space-y-3">
          {optimisticUpdates.map((update) => {
            const isAdminAuthor = update.profiles?.role === 'admin';
            const authorName = update.pending
              ? 'U (wordt verzonden...)'
              : update.profiles?.full_name ||
                update.profiles?.company_name ||
                'Gebruiker';

            return (
              <div
                key={update.id}
                className={`p-4 rounded-xl border space-y-2 transition-opacity ${
                  update.pending
                    ? 'opacity-70 bg-slate-50 border-blue-200'
                    : isAdminAuthor
                    ? 'bg-blue-50/40 border-blue-200/80'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {update.pending ? (
                      <Clock className="w-3.5 h-3.5 text-blue-700 animate-pulse" />
                    ) : (
                      <MessageSquare
                        className={`w-3.5 h-3.5 ${
                          isAdminAuthor ? 'text-blue-700' : 'text-slate-400'
                        }`}
                      />
                    )}
                    <span className="text-xs font-semibold text-slate-900">
                      {authorName}
                    </span>
                    {!update.pending && (
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border ${
                          isAdminAuthor
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {isAdminAuthor ? 'Hirschfeld Digital' : 'Klant'}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {update.pending
                      ? 'Zojuist'
                      : formatDateTime(update.created_at)}
                  </span>
                </div>
                {renderFormattedBody(update.body)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
