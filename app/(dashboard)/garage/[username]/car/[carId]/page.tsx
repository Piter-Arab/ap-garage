import { and, eq } from "drizzle-orm";
import { ArrowLeft, CarFront, Eye, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { db } from "@/db";
import { cars, users } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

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

  const [carRow] = await db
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
    .where(and(eq(cars.id, carId), eq(users.username, username.toLowerCase())))
    .limit(1);

  if (!carRow) {
    notFound();
  }

  const isOwner = currentUser.id === carRow.ownerId;

  return (
    <div className="space-y-6">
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
            Podgląd garażu @{carRow.ownerUsername}
          </span>
        ) : null}
      </div>

      <section className="overflow-hidden rounded-2xl border border-subtle bg-elevated">
        <div className="grid grid-cols-1 md:grid-cols-3">
          <div className="relative aspect-[16/10] bg-surface md:aspect-auto md:min-h-[200px]">
            {carRow.imageUrl ? (
              <Image
                src={carRow.imageUrl}
                alt={carRow.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted">
                <CarFront className="h-10 w-10 opacity-60" />
              </div>
            )}
          </div>

          <div className="space-y-2 p-5 sm:p-6 md:col-span-2">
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
            <p className="text-sm text-secondary">
              {carRow.notes ?? "Brak dodatkowych notatek dla tego projektu."}
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-subtle bg-surface/50 px-6 py-12 text-center">
        <Wrench className="h-8 w-8 text-muted" />
        <h2 className="mt-3 text-base font-semibold text-primary">
          Listy modyfikacji gotowe do podpięcia w Fazie 4
        </h2>
        <p className="mt-1 max-w-md text-sm text-secondary">
          W kolejnej fazie pojawią się tutaj dynamiczne listy kategorii, szybkie
          dodawanie pozycji, sortowanie oraz wykresy finansów.
        </p>
      </section>
    </div>
  );
}

export default function CarDetailPage({ params }: CarDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-40 rounded-xl bg-surface" />
          <div className="h-48 rounded-2xl bg-surface" />
        </div>
      }
    >
      <CarDetailContent params={params} />
    </Suspense>
  );
}
