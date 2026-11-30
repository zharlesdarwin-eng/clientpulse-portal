'use client';

import { useState, useTransition } from 'react';
import { clientSignOffProjectAction } from '@/app/actions/projects';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import type { ProjectStatus } from '@/types/database';

interface ClientSignOffCardProps {
  projectId: string;
  status: ProjectStatus;
}

export function ClientSignOffCard({
  projectId,
  status,
}: ClientSignOffCardProps) {
  const [isPending, startTransition] = useTransition();
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (status !== 'intake' && status !== 'review') {
    return null;
  }

  const handleDecision = (
    decision: 'approve_intake' | 'approve_review' | 'request_revision'
  ) => {
    setError(null);
    startTransition(async () => {
      const result = await clientSignOffProjectAction(
        projectId,
        decision,
        revisionNote
      );
      if (!result.success) {
        setError(result.error || 'Actie mislukt.');
      } else {
        setShowRevisionForm(false);
        setRevisionNote('');
      }
    });
  };

  return (
    <div
      className={`p-5 rounded-xl border space-y-3 ${
        status === 'review'
          ? 'bg-amber-50/60 border-amber-200'
          : 'bg-indigo-50/60 border-indigo-200'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles
              className={`w-4 h-4 ${
                status === 'review' ? 'text-amber-600' : 'text-indigo-600'
              }`}
            />
            <h3 className="text-sm font-semibold text-slate-900">
              {status === 'review'
                ? 'Oplevering klaar voor uw goedkeuring (Sign-off)'
                : 'Intake ingediend — Scope & Start bevestigen'}
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            {status === 'review'
              ? 'Controleer de milestones en opgeleverde bestanden. Keur goed voor livegang of vraag een gerichte revisie aan.'
              : 'Bevestig dat de ingediende scope en het budget definitief zijn om het project in voorbereiding te zetten.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {status === 'intake' ? (
            <Button
              size="sm"
              isLoading={isPending}
              onClick={() => handleDecision('approve_intake')}
            >
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              <span>Akkoord geven</span>
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                isLoading={isPending}
                onClick={() => handleDecision('approve_review')}
                className="bg-emerald-600 hover:bg-emerald-700 border-emerald-600"
              >
                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                <span>Goedkeuren voor Livegang</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => setShowRevisionForm(!showRevisionForm)}
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                <span>Revisie Aanvragen</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showRevisionForm && status === 'review' && (
        <div className="pt-3 border-t border-amber-200 space-y-2.5">
          <label
            htmlFor="revision-note"
            className="block text-xs font-medium text-slate-700"
          >
            Welke aanpassingen zijn er nog nodig? *
          </label>
          <textarea
            id="revision-note"
            rows={3}
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Beschrijf duidelijk welke onderdelen aangepast moeten worden..."
            className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
          />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              isLoading={isPending}
              onClick={() => handleDecision('request_revision')}
            >
              Revisieverzoek Verzenden
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => setShowRevisionForm(false)}
            >
              Annuleren
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
