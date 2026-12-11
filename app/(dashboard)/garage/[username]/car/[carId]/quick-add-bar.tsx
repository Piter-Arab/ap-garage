"use client";

import { AlertCircle, Loader2, Plus, StickyNote } from "lucide-react";
import { type FormEvent, useState, useTransition } from "react";
import type { TaskPriority } from "@/db/schema";
import { parsePlnToGrosze } from "@/lib/format";
import { type CarCategoryItem, TASK_PRIORITIES } from "@/lib/tasks";
import { createTaskAction } from "./actions";

interface QuickAddBarProps {
  carId: string;
  categories: readonly CarCategoryItem[];
}

export function QuickAddBar({ carId, categories }: QuickAddBarProps) {
  const [title, setTitle] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [priority, setPriority] = useState<TaskPriority>("mid");
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const effectiveCategoryId = categories.some((cat) => cat.id === categoryId)
    ? categoryId
    : (categories[0]?.id ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const priceGrosze = parsePlnToGrosze(priceInput);
    if (priceGrosze === null) {
      setError("Podaj poprawną cenę w PLN (np. 450 lub 129,99).");
      return;
    }

    if (!effectiveCategoryId) {
      setError("Brak dostępnych kategorii.");
      return;
    }

    startTransition(async () => {
      const result = await createTaskAction({
        carId,
        categoryId: effectiveCategoryId,
        title,
        notes,
        priceGrosze,
        priority,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      setTitle("");
      setPriceInput("");
      setNotes("");
      setShowNotes(false);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="hidden space-y-3 rounded-2xl border border-subtle bg-elevated p-4 md:block"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="quick-add-title" className="sr-only">
            Nazwa modyfikacji lub serwisu
          </label>
          <input
            id="quick-add-title"
            type="text"
            required
            minLength={2}
            maxLength={120}
            disabled={isPending}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Dodaj pozycję (np. Wymiana oleju Motul 5W40, głośniki przód...)"
            className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
          />
        </div>

        <div className="w-36">
          <label htmlFor="quick-add-price" className="sr-only">
            Cena w PLN
          </label>
          <div className="relative">
            <input
              id="quick-add-price"
              type="text"
              inputMode="decimal"
              disabled={isPending}
              value={priceInput}
              onChange={(event) => setPriceInput(event.target.value)}
              placeholder="0"
              className="h-11 w-full rounded-xl border border-subtle bg-surface pl-3.5 pr-10 font-mono text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
              zł
            </span>
          </div>
        </div>

        <div className="w-44">
          <label htmlFor="quick-add-category" className="sr-only">
            Kategoria
          </label>
          <select
            id="quick-add-category"
            disabled={isPending}
            value={effectiveCategoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="h-11 w-full rounded-xl border border-subtle bg-surface px-3 text-sm text-primary focus:border-strong focus:outline-none disabled:opacity-50"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <fieldset
          aria-label="Priorytet"
          className="flex h-11 items-center gap-1 rounded-xl border border-subtle bg-surface p-1"
        >
          {TASK_PRIORITIES.map((item) => {
            const isActive = priority === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={isActive}
                disabled={isPending}
                onClick={() => setPriority(item.value)}
                className={`h-9 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                  isActive
                    ? item.activeButtonClass
                    : "border-transparent text-secondary hover:bg-hover hover:text-primary"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </fieldset>

        <button
          type="button"
          aria-pressed={showNotes}
          aria-label="Dodaj notatkę"
          disabled={isPending}
          onClick={() => setShowNotes((prev) => !prev)}
          className={`inline-flex h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
            showNotes || notes.length > 0
              ? "border-strong bg-hover text-primary"
              : "border-subtle bg-surface text-secondary hover:border-strong hover:text-primary"
          }`}
        >
          <StickyNote className="h-4 w-4" />
          Notatka
        </button>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Dodaj
        </button>
      </div>

      {showNotes ? (
        <div>
          <label htmlFor="quick-add-notes" className="sr-only">
            Dodatkowe notatki
          </label>
          <textarea
            id="quick-add-notes"
            rows={2}
            maxLength={1000}
            disabled={isPending}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Link do części, numer OEM, sklep, uwagi montażowe..."
            className="w-full resize-none rounded-xl border border-subtle bg-surface px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
          />
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-priority-urgent/30 bg-priority-urgent/10 px-3.5 py-2 text-xs text-priority-urgent"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}
    </form>
  );
}
