'use client';

import { ErrorView } from '@/components/ui/error-view';

export default function AdminError({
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
      title="Fout in de beheeromgeving"
      backHref="/admin"
      backLabel="Terug naar Beheerdersdashboard"
    />
  );
}
