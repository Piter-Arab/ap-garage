import { asc } from "drizzle-orm";
import { CarFront, LogOut, Settings, Shield, Tags } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { logoutAction } from "./login/actions";

async function AuthenticatedHub() {
  const [user, activeCategories] = await Promise.all([
    requireAuth(),
    db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.createdAt)),
  ]);

  return (
    <section className="w-full max-w-md space-y-6 rounded-2xl border border-subtle bg-elevated p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-strong bg-surface">
            <CarFront className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-primary">
              AP Garage
            </h1>
            <p className="text-sm text-secondary">
              Zalogowano jako{" "}
              <span className="font-mono text-primary">{user.username}</span>
            </p>
          </div>
        </div>

        {user.isAdmin ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-priority-mid/30 bg-priority-mid/10 px-2.5 py-1 text-xs font-medium text-priority-mid">
            <Shield className="h-3 w-3" />
            Admin
          </span>
        ) : null}
      </div>

      <div className="space-y-2 rounded-xl border border-subtle bg-surface p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">
          Aktywne kategorie z bazy ({activeCategories.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {activeCategories.map((category) => (
            <span
              key={category.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-subtle bg-elevated px-2.5 py-1 text-xs text-primary"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              {category.name}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <Link
          href="/settings"
          className="flex h-11 w-full items-center justify-between rounded-xl border border-subtle bg-surface px-4 text-sm font-medium text-primary transition-colors hover:border-strong hover:bg-hover"
        >
          <span className="inline-flex items-center gap-2.5">
            <Settings className="h-4 w-4 text-secondary" />
            Ustawienia konta i zmiana hasła
          </span>
        </Link>

        {user.isAdmin ? (
          <Link
            href="/admin/categories"
            className="flex h-11 w-full items-center justify-between rounded-xl border border-subtle bg-surface px-4 text-sm font-medium text-primary transition-colors hover:border-strong hover:bg-hover"
          >
            <span className="inline-flex items-center gap-2.5">
              <Tags className="h-4 w-4 text-priority-mid" />
              Zarządzaj kategoriami (Admin)
            </span>
          </Link>
        ) : null}

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-subtle bg-primary px-4 text-sm font-medium text-secondary transition-colors hover:border-strong hover:text-primary"
          >
            <LogOut className="h-4 w-4" />
            Wyloguj się
          </button>
        </form>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-primary px-4 py-10">
      <Suspense
        fallback={
          <div className="h-80 w-full max-w-md animate-pulse rounded-2xl bg-surface" />
        }
      >
        <AuthenticatedHub />
      </Suspense>
    </main>
  );
}
