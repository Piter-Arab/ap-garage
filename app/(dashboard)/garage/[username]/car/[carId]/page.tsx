import { and, asc, desc, eq } from "drizzle-orm";
import { ArrowLeft, CarFront, Eye, PieChart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { db } from "@/db";
import { cars, categories, tasks, users } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { getCarImageSrc } from "@/lib/blob-url";
import { buildCarFinanceSummary } from "@/lib/finance";
import { formatPln } from "@/lib/format";
import type { CarCategoryItem, CarTaskItem } from "@/lib/tasks";
import { CarFinanceCharts } from "./car-finance-charts";
import { CarTasksWorkspace } from "./car-tasks-workspace";

interface CarDetailPageProps {
  params: Promise<{ username: string; carId: string }>;
}

const uuidSchema = z.string().uuid();

async function CarDetailContent({ params }: CarDetailPageProps) {
  const [{ username, carId }, currentUser] = await Promise.all([
    params,
    requireAuth(),
  ]);

  if (!uuidSchema.safeParse(carId).success) {
    notFound();
  }

  const [[carRow], categoryRows, taskRows] = await Promise.all([
    db
      .select({
        id: cars.id,
        name: cars.name,
        year: cars.year,
        notes: cars.notes,
        imageUrl: cars.imageUrl,
        ownerId: users.id,
        ownerUsername: users.username,
      })
      .from(cars)
      .innerJoin(users, eq(cars.userId, users.id))
      .where(
        and(eq(cars.id, carId), eq(users.username, username.toLowerCase())),
      )
      .limit(1),
    db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        color: categories.color,
        sortOrder: categories.sortOrder,
      })
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.createdAt)),
    db
      .select({
        id: tasks.id,
        carId: tasks.carId,
        categoryId: tasks.categoryId,
        title: tasks.title,
        notes: tasks.notes,
        priceGrosze: tasks.priceGrosze,
        priority: tasks.priority,
        isDone: tasks.isDone,
        createdAt: tasks.createdAt,
      })
      .from(tasks)
      .where(eq(tasks.carId, carId))
      .orderBy(desc(tasks.createdAt)),
  ]);

  if (!carRow) {
    notFound();
  }

  const isOwner = currentUser.id === carRow.ownerId;
  const imageSrc = getCarImageSrc(carRow.imageUrl);

  const formattedCategories: CarCategoryItem[] = categoryRows;
  const formattedTasks: CarTaskItem[] = taskRows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));

  const financeSummary = buildCarFinanceSummary(
    formattedCategories,
    formattedTasks,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Link
          href={`/garage/${carRow.ownerUsername}`}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-subtle bg-surface px-3.5 text-sm text-secondary transition-colors hover:border-strong hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Powrót do garażu
        </Link>

        <div className="flex items-center gap-2">
          <a
            href="#finanse"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-subtle bg-surface px-3.5 text-xs font-medium text-secondary transition-colors hover:border-strong hover:text-primary"
          >
            <PieChart className="h-3.5 w-3.5" />
            Wykresy
          </a>

          {!isOwner ? (
            <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-strong bg-surface px-3 text-xs font-medium text-secondary">
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                Podgląd @{carRow.ownerUsername} (read-only)
              </span>
              <span className="sm:hidden">Read-only</span>
            </span>
          ) : null}
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-subtle bg-elevated">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="relative aspect-[16/9] bg-surface md:aspect-auto md:min-h-[200px]">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={carRow.name}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted">
                <CarFront className="h-10 w-10 opacity-60" />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-4 p-4 sm:p-6 md:col-span-2">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-semibold text-primary sm:text-2xl">
                  {carRow.name}
                </h1>
                {carRow.year ? (
                  <span className="rounded-lg border border-subtle bg-surface px-2.5 py-0.5 font-mono text-xs text-secondary">
                    {carRow.year}
                  </span>
                ) : null}
              </div>
              {carRow.notes ? (
                <p className="text-sm text-secondary">{carRow.notes}</p>
              ) : null}
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Cały budżet
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
                    {formatPln(financeSummary.totalGrosze)}
                  </p>
                </div>
                <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Wydane
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-priority-chill">
                    {formatPln(financeSummary.spentGrosze)}
                  </p>
                </div>
                <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Pozostało
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
                    {formatPln(financeSummary.remainingGrosze)}
                  </p>
                </div>
                <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Pali się
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-priority-urgent">
                    {formatPln(financeSummary.urgentOpenGrosze)}
                  </p>
                </div>
              </div>

              {financeSummary.totalGrosze > 0 ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-muted">
                    <span>Postęp realizacji budżetu</span>
                    <span className="font-mono text-secondary">
                      {financeSummary.completionPercent}% (
                      {financeSummary.doneTasks}/{financeSummary.totalTasks}{" "}
                      zadań)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-priority-chill transition-all"
                      style={{ width: `${financeSummary.completionPercent}%` }}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <CarTasksWorkspace
        carId={carRow.id}
        categories={formattedCategories}
        tasks={formattedTasks}
        isOwner={isOwner}
      />

      <CarFinanceCharts summary={financeSummary} />
    </div>
  );
}

export default function CarDetailPage({ params }: CarDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-5 animate-pulse">
          <div className="h-10 w-40 rounded-xl bg-surface" />
          <div className="h-44 rounded-2xl bg-surface" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="h-72 rounded-2xl bg-surface" />
            <div className="h-72 rounded-2xl bg-surface" />
            <div className="h-72 rounded-2xl bg-surface" />
          </div>
        </div>
      }
    >
      <CarDetailContent params={params} />
    </Suspense>
  );
}
