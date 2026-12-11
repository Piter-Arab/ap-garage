"use client";

import {
  AlertCircle,
  Check,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useState, useTransition } from "react";
import type { TaskPriority } from "@/db/schema";
import { groszeToInputValue, parsePlnToGrosze } from "@/lib/format";
import {
  type CarCategoryItem,
  type CarTaskItem,
  TASK_PRIORITIES,
} from "@/lib/tasks";
import {
  createTaskAction,
  deleteTaskAction,
  updateTaskAction,
} from "./actions";

interface TaskModalProps {
  carId: string;
  categories: readonly CarCategoryItem[];
  defaultCategoryId: string;
  task?: CarTaskItem;
  onClose: () => void;
}

export function TaskModal({
  carId,
  categories,
  defaultCategoryId,
  task,
  onClose,
}: TaskModalProps) {
  const isEditing = Boolean(task);

  const [title, setTitle] = useState(task?.title ?? "");
  const [priceInput, setPriceInput] = useState(
    task ? groszeToInputValue(task.priceGrosze) : "",
  );
  const [categoryId, setCategoryId] = useState(
    task?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? "",
  );
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? "mid",
  );
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [isDone, setIsDone] = useState(task?.isDone ?? false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPending, onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const priceGrosze = parsePlnToGrosze(priceInput);
    if (priceGrosze === null) {
      setError("Podaj poprawną cenę w PLN (np. 450 lub 129,99).");
      return;
    }

    startTransition(async () => {
      const result = task
        ? await updateTaskAction({
            taskId: task.id,
            categoryId,
            title,
            notes,
            priceGrosze,
            priority,
            isDone,
          })
        : await createTaskAction({
            carId,
            categoryId,
            title,
            notes,
            priceGrosze,
            priority,
          });

      if (result.error) {
        setError(result.error);
        return;
      }

      onClose();
    });
  }

  function handleDelete() {
    if (!task) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await deleteTaskAction(task.id);
      if (result.error) {
        setError(result.error);
        setConfirmingDelete(false);
        return;
      }
      onClose();
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Zamknij okno"
        disabled={isPending}
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
      />

      <div className="relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-subtle bg-elevated p-5 sm:max-w-lg sm:rounded-2xl sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-primary"
            >
              {isEditing ? "Edytuj pozycję" : "Nowa pozycja"}
            </h2>
            <p className="text-xs text-secondary">
              {isEditing
                ? "Zmień szczegóły, cenę, kategorię lub usuń zadanie."
                : "Dodaj modyfikację lub czynność serwisową do listy."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Zamknij"
            disabled={isPending}
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-subtle bg-surface text-secondary transition-colors hover:border-strong hover:text-primary disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="task-title"
              className="block text-xs font-medium uppercase tracking-wider text-secondary"
            >
              Nazwa
            </label>
            <input
              id="task-title"
              type="text"
              required
              minLength={2}
              maxLength={120}
              disabled={isPending}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="np. Tarcze i klocki tył, subwoofer bagażnik..."
              className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="task-category"
                className="block text-xs font-medium uppercase tracking-wider text-secondary"
              >
                Kategoria
              </label>
              <select
                id="task-category"
                disabled={isPending}
                value={categoryId}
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

            <div className="space-y-1.5">
              <label
                htmlFor="task-price"
                className="block text-xs font-medium uppercase tracking-wider text-secondary"
              >
                Cena (PLN)
              </label>
              <div className="relative">
                <input
                  id="task-price"
                  type="text"
                  inputMode="decimal"
                  disabled={isPending}
                  value={priceInput}
                  onChange={(event) => setPriceInput(event.target.value)}
                  placeholder="0"
                  className="h-11 w-full rounded-xl border border-subtle bg-surface pl-3.5 pr-10 font-mono text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                  zł
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wider text-secondary">
              Priorytet
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TASK_PRIORITIES.map((item) => {
                const isActive = priority === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={isActive}
                    disabled={isPending}
                    onClick={() => setPriority(item.value)}
                    className={`h-11 rounded-xl border text-xs font-semibold transition-colors ${
                      isActive
                        ? item.activeButtonClass
                        : "border-subtle bg-surface text-secondary hover:border-strong hover:text-primary"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="task-notes"
              className="block text-xs font-medium uppercase tracking-wider text-secondary"
            >
              Dodatkowe notatki (opcjonalne)
            </label>
            <textarea
              id="task-notes"
              rows={3}
              maxLength={1000}
              disabled={isPending}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Numery części, sklep, linki, uwagi..."
              className="w-full resize-none rounded-xl border border-subtle bg-surface px-3.5 py-2.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
            />
          </div>

          {isEditing ? (
            <button
              type="button"
              aria-pressed={isDone}
              disabled={isPending}
              onClick={() => setIsDone((prev) => !prev)}
              className={`flex h-11 w-full items-center justify-between rounded-xl border px-3.5 text-sm font-medium transition-colors ${
                isDone
                  ? "border-priority-chill/40 bg-priority-chill/10 text-priority-chill"
                  : "border-subtle bg-surface text-secondary hover:border-strong hover:text-primary"
              }`}
            >
              <span>Status: {isDone ? "Zrobione" : "Do zrobienia"}</span>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                  isDone
                    ? "border-priority-chill bg-priority-chill text-primary"
                    : "border-strong bg-elevated"
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5 text-black" /> : null}
              </span>
            </button>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-priority-urgent/30 bg-priority-urgent/10 px-3.5 py-2.5 text-sm text-priority-urgent"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
            {isEditing ? (
              confirmingDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setConfirmingDelete(false)}
                    className="h-11 rounded-xl border border-subtle bg-surface px-3.5 text-xs font-medium text-secondary hover:border-strong hover:text-primary"
                  >
                    Anuluj
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleDelete}
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-priority-urgent px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Potwierdź usunięcie"
                    )}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-subtle bg-surface px-3.5 text-sm font-medium text-secondary transition-colors hover:border-priority-urgent/40 hover:bg-priority-urgent/10 hover:text-priority-urgent disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Usuń
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                disabled={isPending}
                onClick={onClose}
                className="h-11 rounded-xl border border-subtle bg-surface px-4 text-sm font-medium text-secondary transition-colors hover:border-strong hover:text-primary disabled:opacity-50"
              >
                Anuluj
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Zapisywanie...
                  </>
                ) : isEditing ? (
                  <>
                    <Save className="h-4 w-4" />
                    Zapisz zmiany
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Dodaj pozycję
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
