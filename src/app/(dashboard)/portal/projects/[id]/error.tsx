'use client';

import { ErrorView } from '@/components/ui/error-view';

export default function ProjectDetailError({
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
      title="Projectgegevens konden niet worden geladen"
      backHref="/portal"
      backLabel="Terug naar Mijn Projecten"
    />
  );
}
