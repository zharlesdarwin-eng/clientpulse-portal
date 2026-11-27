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
      className={`p-5 rounded-2xl border space-y-3 ${
        status === 'review'
          ? 'bg-purple-950/20 border-purple-700/50'
          : 'bg-amber-950/20 border-amber-700/50'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles
              className={`w-4 h-4 ${
                status === 'review' ? 'text-purple-400' : 'text-amber-400'
              }`}
            />
            <h3 className="text-sm font-semibold text-white">
              {status === 'review'
                ? 'Oplevering klaar voor uw goedkeuring (Sign-off)'
                : 'Intake ingediend — Scope & Start bevestigen'}
            </h3>
          </div>
          <p className="text-xs text-slate-300">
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
              <span>Akkoord geven op Scope</span>
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                isLoading={isPending}
                onClick={() => handleDecision('approve_review')}
                className="bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25"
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
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showRevisionForm && status === 'review' && (
        <div className="pt-3 border-t border-purple-800/40 space-y-2.5">
          <label
            htmlFor="revision-note"
            className="block text-xs font-medium text-slate-200"
          >
            Welke aanpassingen zijn er nog nodig? *
          </label>
          <textarea
            id="revision-note"
            rows={3}
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Beschrijf duidelijk welke onderdelen aangepast moeten worden..."
            className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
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
