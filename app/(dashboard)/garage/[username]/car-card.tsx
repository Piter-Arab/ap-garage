"use client";

import {
  ArrowUpRight,
  CarFront,
  CheckCircle2,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { getCarImageSrc } from "@/lib/blob-url";
import { formatPln } from "@/lib/format";
import { deleteCarAction } from "../actions";
import { CarFormModal } from "./car-form-modal";

export interface GarageCarItem {
  id: string;
  name: string;
  year: number | null;
  notes: string | null;
  imageUrl: string | null;
  totalTasks: number;
  openTasks: number;
  totalPriceGrosze: number;
}

interface CarCardProps {
  car: GarageCarItem;
  ownerUsername: string;
  ownerUserId: string;
  isOwner: boolean;
}

export function CarCard({
  car,
  ownerUsername,
  ownerUserId,
  isOwner,
}: CarCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const carHref = `/garage/${ownerUsername}/car/${car.id}`;
  const imageSrc = getCarImageSrc(car.imageUrl);

  function handleDelete() {
    setDeleteError(null);
    startDeleteTransition(async () => {
      const result = await deleteCarAction(car.id);
      if (result.error) {
        setDeleteError(result.error);
        setIsConfirmingDelete(false);
      }
    });
  }

  return (
    <>
      <article className="flex flex-col overflow-hidden rounded-2xl border border-subtle bg-elevated transition-colors hover:border-strong">
        <Link href={carHref} className="group flex flex-1 flex-col">
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-subtle bg-surface">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={car.name}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
                <CarFront className="h-9 w-9 opacity-60" />
                <span className="text-xs">Brak zdjęcia</span>
              </div>
            )}

            {car.year ? (
              <span className="absolute left-3 top-3 rounded-lg border border-strong/80 bg-primary/85 px-2.5 py-1 font-mono text-xs font-medium text-primary backdrop-blur-sm">
                {car.year}
              </span>
            ) : null}

            <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg border border-strong/70 bg-primary/80 text-secondary backdrop-blur-sm transition-colors group-hover:text-primary">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 p-4">
            <div className="space-y-1">
              <h2 className="truncate text-base font-semibold text-primary">
                {car.name}
              </h2>
              {car.notes ? (
                <p className="line-clamp-2 text-xs leading-relaxed text-secondary">
                  {car.notes}
                </p>
              ) : (
                <p className="text-xs text-muted">Brak opisu projektu</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-subtle pt-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted">
                  Do zrobienia
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-primary">
                  <CheckCircle2 className="h-3.5 w-3.5 text-secondary" />
                  {car.openTasks}
                  <span className="text-xs font-normal text-muted">
                    / {car.totalTasks}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wider text-muted">
                  Budżet
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
                  {formatPln(car.totalPriceGrosze)}
                </p>
              </div>
            </div>
          </div>
        </Link>

        {isOwner ? (
          <div className="border-t border-subtle bg-surface/60 px-3 py-2">
            {isConfirmingDelete ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-secondary">
                  Usunąć auto i zadania?
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setIsConfirmingDelete(false)}
                    className="h-9 rounded-lg border border-subtle bg-elevated px-2.5 text-xs font-medium text-secondary hover:border-strong hover:text-primary"
                  >
                    Anuluj
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={handleDelete}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-priority-urgent px-3 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Usuń"
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-secondary transition-colors hover:bg-hover hover:text-primary"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edytuj
                </button>
                <button
                  type="button"
                  aria-label={`Usuń ${car.name}`}
                  onClick={() => setIsConfirmingDelete(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-secondary transition-colors hover:bg-priority-urgent/10 hover:text-priority-urgent"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Usuń
                </button>
              </div>
            )}

            {deleteError ? (
              <p role="alert" className="mt-1.5 text-xs text-priority-urgent">
                {deleteError}
              </p>
            ) : null}
          </div>
        ) : null}
      </article>

      {isEditing ? (
        <CarFormModal
          userId={ownerUserId}
          car={{
            id: car.id,
            name: car.name,
            year: car.year,
            notes: car.notes,
            imageUrl: car.imageUrl,
          }}
          onClose={() => setIsEditing(false)}
        />
      ) : null}
    </>
  );
}
