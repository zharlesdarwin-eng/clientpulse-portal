'use client';

import { ErrorView } from '@/components/ui/error-view';

export default function PortalError({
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
      title="Fout bij laden van uw klantenportaal"
      backHref="/portal"
      backLabel="Naar Mijn Projecten"
    />
  );
}
