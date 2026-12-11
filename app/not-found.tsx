import { CarFront, Home } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-primary px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-subtle bg-elevated p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-strong bg-surface text-secondary">
          <CarFront className="h-6 w-6" />
        </div>

        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-muted">
          404
        </p>
        <h1 className="mt-1 text-lg font-semibold text-primary">
          Nie znaleziono strony
        </h1>
        <p className="mt-1.5 text-sm text-secondary">
          Podany adres nie istnieje albo został przeniesiony.
        </p>

        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
        >
          <Home className="h-4 w-4" />
          Wróć do garażu
        </Link>
      </section>
    </main>
  );
}
