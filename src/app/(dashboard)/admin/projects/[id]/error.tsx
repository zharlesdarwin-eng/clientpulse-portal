'use client';

import { ErrorView } from '@/components/ui/error-view';

export default function AdminProjectDetailError({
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
      title="Projectbeheer kon niet worden geladen"
      backHref="/admin"
      backLabel="Terug naar Beheerdersdashboard"
    />
  );
}
