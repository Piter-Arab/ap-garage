import { and, asc, desc, eq } from "drizzle-orm";
import { ArrowLeft, CarFront, Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { db } from "@/db";
import { cars, categories, tasks, users } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { getCarImageSrc } from "@/lib/blob-url";
import { formatPln } from "@/lib/format";
import type { CarCategoryItem, CarTaskItem } from "@/lib/tasks";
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

  const formattedCategories: CarCategoryItem[] = categoryRows;
  const formattedTasks: CarTaskItem[] = taskRows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));

  const totalBudgetGrosze = formattedTasks.reduce(
    (sum, item) => sum + item.priceGrosze,
    0,
  );
  const spentGrosze = formattedTasks
    .filter((item) => item.isDone)
    .reduce((sum, item) => sum + item.priceGrosze, 0);
  const remainingGrosze = totalBudgetGrosze - spentGrosze;
  const urgentGrosze = formattedTasks
    .filter((item) => !item.isDone && item.priority === "urgent")
    .reduce((sum, item) => sum + item.priceGrosze, 0);
  const imageSrc = getCarImageSrc(carRow.imageUrl);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/garage/${carRow.ownerUsername}`}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-subtle bg-surface px-3.5 text-sm text-secondary transition-colors hover:border-strong hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Powrót do garażu
        </Link>

        {!isOwner ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-strong bg-surface px-3 py-1 text-xs font-medium text-secondary">
            <Eye className="h-3.5 w-3.5" />
            Podgląd garażu @{carRow.ownerUsername} (read-only)
          </span>
        ) : null}
      </div>

      <section className="overflow-hidden rounded-2xl border border-subtle bg-elevated">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="relative aspect-[16/9] bg-surface md:aspect-auto md:min-h-[180px]">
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

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-muted">
                  Cały budżet
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
                  {formatPln(totalBudgetGrosze)}
                </p>
              </div>
              <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-muted">
                  Wydane
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-priority-chill">
                  {formatPln(spentGrosze)}
                </p>
              </div>
              <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-muted">
                  Pozostało
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
                  {formatPln(remainingGrosze)}
                </p>
              </div>
              <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-muted">
                  Pali się
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-priority-urgent">
                  {formatPln(urgentGrosze)}
                </p>
              </div>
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
