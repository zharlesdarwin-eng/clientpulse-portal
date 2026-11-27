'use client';

import { ErrorView } from '@/components/ui/error-view';

export default function IntakeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorView
      error={error}
      reset={reset}
      title="Fout bij laden van project-intake"
      backHref="/portal"
      backLabel="Terug naar Mijn Projecten"
    />
  );
}
