import { CarFront } from "lucide-react";
import Link from "next/link";

export default function GarageNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-subtle bg-elevated px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-strong bg-surface">
        <CarFront className="h-6 w-6 text-secondary" />
      </div>
      <h1 className="mt-4 text-lg font-semibold text-primary">
        Nie znaleziono garażu
      </h1>
      <p className="mt-1 text-sm text-secondary">
        Taki użytkownik lub samochód nie istnieje.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
      >
        Wróć do swojego garażu
      </Link>
    </div>
  );
}
