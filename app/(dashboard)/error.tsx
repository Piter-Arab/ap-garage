"use client";

import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error("Błąd widoku dashboardu:", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-subtle bg-elevated px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-priority-urgent/30 bg-priority-urgent/10 text-priority-urgent">
        <AlertTriangle className="h-6 w-6" />
      </div>

      <h1 className="mt-4 text-lg font-semibold text-primary">
        Coś poszło nie tak
      </h1>
      <p className="mt-1.5 text-sm text-secondary">
        Nie udało się załadować tego widoku. Spróbuj odświeżyć lub wróć do
        swojego garażu.
      </p>

      {error.digest ? (
        <p className="mt-3 font-mono text-[11px] text-muted">
          Kod błędu: {error.digest}
        </p>
      ) : null}

      <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
        >
          <RotateCcw className="h-4 w-4" />
          Spróbuj ponownie
        </button>

        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-subtle bg-surface px-4 text-sm font-medium text-secondary transition-colors hover:border-strong hover:text-primary"
        >
          <Home className="h-4 w-4" />
          Strona główna
        </Link>
      </div>
    </div>
  );
}
