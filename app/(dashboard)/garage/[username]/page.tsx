import { asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { CarFront, Eye, Wrench } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/db";
import { cars, categories, tasks, users } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { buildGarageFinanceSummary } from "@/lib/finance";
import { formatPln } from "@/lib/format";
import { AddCarCard } from "./add-car-card";
import { CarCard, type GarageCarItem } from "./car-card";
import { GarageFinanceSummary } from "./garage-finance-summary";

interface GaragePageProps {
  params: Promise<{ username: string }>;
}

async function GarageContent({ params }: GaragePageProps) {
  const [{ username }, currentUser] = await Promise.all([
    params,
    requireAuth(),
  ]);

  const normalizedUsername = username.toLowerCase();

  const [garageOwner] = await db
    .select({
      id: users.id,
      username: users.username,
    })
    .from(users)
    .where(eq(users.username, normalizedUsername))
    .limit(1);

  if (!garageOwner) {
    notFound();
  }

  const isOwner = currentUser.id === garageOwner.id;

  const [carRows, categoryRows] = await Promise.all([
    db
      .select({
        id: cars.id,
        name: cars.name,
        year: cars.year,
        notes: cars.notes,
        imageUrl: cars.imageUrl,
        totalTasks: count(tasks.id),
        openTasks: sql<number>`count(${tasks.id}) filter (where ${tasks.isDone} = false)::int`,
        totalPriceGrosze: sql<number>`coalesce(sum(${tasks.priceGrosze}), 0)::int`,
      })
      .from(cars)
      .leftJoin(tasks, eq(tasks.carId, cars.id))
      .where(eq(cars.userId, garageOwner.id))
      .groupBy(cars.id)
      .orderBy(desc(cars.createdAt)),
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
  ]);

  const formattedCars: GarageCarItem[] = carRows.map((row) => ({
    id: row.id,
    name: row.name,
    year: row.year,
    notes: row.notes,
    imageUrl: row.imageUrl,
    totalTasks: Number(row.totalTasks),
    openTasks: Number(row.openTasks),
    totalPriceGrosze: Number(row.totalPriceGrosze),
  }));

  const carIds = formattedCars.map((car) => car.id);
  const garageTaskRows =
    carIds.length > 0
      ? await db
          .select({
            carId: tasks.carId,
            categoryId: tasks.categoryId,
            priceGrosze: tasks.priceGrosze,
            priority: tasks.priority,
            isDone: tasks.isDone,
          })
          .from(tasks)
          .where(inArray(tasks.carId, carIds))
      : [];

  const garageFinance = buildGarageFinanceSummary(
    categoryRows,
    formattedCars.map((car) => ({ id: car.id, name: car.name })),
    garageTaskRows,
  );

  const totalOpenTasks = formattedCars.reduce(
    (sum, item) => sum + item.openTasks,
    0,
  );

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-subtle bg-elevated p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-primary sm:text-2xl">
              {isOwner ? "Twój garaż" : `Garaż @${garageOwner.username}`}
            </h1>

            {!isOwner ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-strong bg-surface px-2.5 py-0.5 text-xs font-medium text-secondary">
                <Eye className="h-3.5 w-3.5" />
                Tylko podgląd
              </span>
            ) : null}
          </div>

          <p className="text-sm text-secondary">
            {isOwner
              ? "Zarządzaj swoimi autami, planuj modyfikacje i kontroluj wydatki."
              : `Przeglądasz projekty użytkownika ${garageOwner.username} w trybie read-only.`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-3">
          <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
            <p className="text-[10px] uppercase tracking-wider text-muted">
              Auta
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
              {formattedCars.length}
            </p>
          </div>
          <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
            <p className="text-[10px] uppercase tracking-wider text-muted">
              Otwarte
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
              {totalOpenTasks}
            </p>
          </div>
          <div className="rounded-xl border border-subtle bg-surface px-3 py-2">
            <p className="text-[10px] uppercase tracking-wider text-muted">
              Budżet
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
              {formatPln(garageFinance.totalGrosze)}
            </p>
          </div>
        </div>
      </section>

      {formattedCars.length === 0 && !isOwner ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-subtle bg-elevated px-6 py-14 text-center">
          <CarFront className="h-10 w-10 text-muted" />
          <p className="mt-3 text-base font-medium text-primary">
            Ten garaż jest jeszcze pusty
          </p>
          <p className="mt-1 text-sm text-secondary">
            Użytkownik{" "}
            <span className="font-mono text-primary">
              {garageOwner.username}
            </span>{" "}
            nie dodał jeszcze żadnego auta.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {formattedCars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              ownerUsername={garageOwner.username}
              ownerUserId={garageOwner.id}
              isOwner={isOwner}
            />
          ))}

          {isOwner ? <AddCarCard userId={garageOwner.id} /> : null}
        </section>
      )}

      <GarageFinanceSummary
        summary={garageFinance}
        ownerUsername={garageOwner.username}
      />

      {formattedCars.length > 0 ? (
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Wrench className="h-3.5 w-3.5" />
          Kliknij wybrane auto, aby przejść do list modyfikacji i podsumowania
          finansów.
        </p>
      ) : null}
    </div>
  );
}

export default function GaragePage({ params }: GaragePageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-28 rounded-2xl bg-surface" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-72 rounded-2xl bg-surface" />
            <div className="h-72 rounded-2xl bg-surface" />
          </div>
        </div>
      }
    >
      <GarageContent params={params} />
    </Suspense>
  );
}
