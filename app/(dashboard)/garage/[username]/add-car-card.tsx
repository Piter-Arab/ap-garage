"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { CarFormModal } from "./car-form-modal";

interface AddCarCardProps {
  userId: string;
}

export function AddCarCard({ userId }: AddCarCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="group flex min-h-[260px] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-strong bg-surface/50 p-6 text-center transition-colors hover:border-primary/60 hover:bg-surface"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-subtle bg-elevated text-secondary transition-transform group-hover:scale-105 group-hover:text-primary">
          <Plus className="h-6 w-6" />
        </span>
        <div>
          <p className="text-base font-semibold text-primary">Kolejna Fura</p>
          <p className="mt-0.5 text-xs text-muted">
            Dodaj nowe auto i zacznij planować mody
          </p>
        </div>
      </button>

      {isOpen ? (
        <CarFormModal userId={userId} onClose={() => setIsOpen(false)} />
      ) : null}
    </>
  );
}
