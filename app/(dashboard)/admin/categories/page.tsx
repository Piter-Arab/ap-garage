import { asc, count, eq } from "drizzle-orm";
import { ArrowLeft, Shield, Tags } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { categories, tasks } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { CategoryForm } from "./category-form";
import { DeleteCategoryButton } from "./delete-category-button";

async function AdminCategoriesContent() {
  await requireAdmin();

  const categoryRows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      color: categories.color,
      sortOrder: categories.sortOrder,
      taskCount: count(tasks.id),
    })
    .from(categories)
    .leftJoin(tasks, eq(tasks.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.createdAt));

  const isOnlyOneLeft = categoryRows.length <= 1;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-subtle bg-surface px-3.5 text-sm text-secondary transition-colors hover:border-strong hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Powrót
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-priority-mid/30 bg-priority-mid/10 px-3 py-1 text-xs font-medium text-priority-mid">
          <Shield className="h-3.5 w-3.5" />
          Panel admina
        </span>
      </div>

      <section className="space-y-5 rounded-2xl border border-subtle bg-elevated p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-strong bg-surface">
            <Tags className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-primary">
              Kategorie modyfikacji
            </h1>
            <p className="text-sm text-secondary">
              Zmiany są natychmiast widoczne w listach i wykresach wszystkich
              garaży.
            </p>
          </div>
        </div>

        <CategoryForm />
      </section>

      <section className="space-y-3 rounded-2xl border border-subtle bg-elevated p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary">
            Aktywne kategorie ({categoryRows.length})
          </h2>
        </div>

        <ul className="divide-y divide-subtle rounded-xl border border-subtle bg-surface">
          {categoryRows.map((category) => {
            const hasTasks = category.taskCount > 0;
            const disabled = hasTasks || isOnlyOneLeft;
            const disabledReason = hasTasks
              ? `Używana (${category.taskCount})`
              : isOnlyOneLeft
                ? "Ostatnia"
                : undefined;

            return (
              <li
                key={category.id}
                className="flex items-center justify-between gap-3 p-3.5 sm:px-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-primary">
                      {category.name}
                    </p>
                    <p className="text-xs font-mono text-muted">
                      /{category.slug} · {category.taskCount} zadań
                    </p>
                  </div>
                </div>

                <DeleteCategoryButton
                  categoryId={category.id}
                  categoryName={category.name}
                  disabled={disabled}
                  disabledReason={disabledReason}
                />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <div className="py-2 sm:py-4">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-2xl animate-pulse space-y-4">
            <div className="h-11 w-28 rounded-xl bg-surface" />
            <div className="h-64 rounded-2xl bg-surface" />
            <div className="h-48 rounded-2xl bg-surface" />
          </div>
        }
      >
        <AdminCategoriesContent />
      </Suspense>
    </div>
  );
}
