"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import "./globals.css";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("Krytyczny błąd aplikacji:", error);
  }, [error]);

  return (
    <html lang="pl" className="h-full antialiased">
      <body className="flex min-h-full items-center justify-center bg-primary px-4 text-primary">
        <main className="w-full max-w-md rounded-2xl border border-subtle bg-elevated p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-priority-urgent/30 bg-priority-urgent/10 text-priority-urgent">
            <AlertTriangle className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-lg font-semibold text-primary">
            Krytyczny błąd aplikacji
          </h1>
          <p className="mt-1.5 text-sm text-secondary">
            Wystąpił nieoczekiwany problem podczas ładowania AP Garage.
          </p>

          {error.digest ? (
            <p className="mt-3 font-mono text-[11px] text-muted">
              Kod: {error.digest}
            </p>
          ) : null}

          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" />
            Odśwież aplikację
          </button>
        </main>
      </body>
    </html>
  );
}
