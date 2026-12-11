"use client";

import { AlertCircle, CheckCircle2, Loader2, Plus } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { type CategoryFormState, createCategoryAction } from "./actions";

const COLOR_PRESETS: readonly { label: string; value: string }[] = [
  { label: "Błękitny", value: "#38bdf8" },
  { label: "Bursztynowy", value: "#f59e0b" },
  { label: "Fioletowy", value: "#a855f7" },
  { label: "Szmaragdowy", value: "#10b981" },
  { label: "Różowy", value: "#f43f5e" },
  { label: "Indygo", value: "#6366f1" },
  { label: "Limonkowy", value: "#84cc16" },
  { label: "Pomarańczowy", value: "#f97316" },
];

const initialState: CategoryFormState = {
  status: "idle",
  message: null,
};

export function CategoryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedColor, setSelectedColor] = useState<string>(
    COLOR_PRESETS[0].value,
  );
  const [state, formAction, isPending] = useActionState(
    createCategoryAction,
    initialState,
  );

  useEffect(() => {
    if (state.status === "success" && state.timestamp) {
      formRef.current?.reset();
    }
  }, [state.status, state.timestamp]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <input type="hidden" name="color" value={selectedColor} />

      <div className="space-y-1.5">
        <label
          htmlFor="categoryName"
          className="block text-xs font-medium uppercase tracking-wider text-secondary"
        >
          Nazwa nowej kategorii
        </label>
        <input
          id="categoryName"
          name="name"
          type="text"
          minLength={2}
          maxLength={30}
          required
          disabled={isPending}
          placeholder="np. Zawieszenie, Wnętrze, Wydech"
          className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-medium uppercase tracking-wider text-secondary">
          Kolor w wykresach i zakładkach
        </span>
        <div className="flex flex-wrap gap-2.5">
          {COLOR_PRESETS.map((preset) => {
            const isSelected = selectedColor === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                aria-label={`Wybierz kolor ${preset.label}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedColor(preset.value)}
                className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-transform ${
                  isSelected
                    ? "scale-105 border-primary bg-hover"
                    : "border-subtle bg-surface hover:border-strong"
                }`}
              >
                <span
                  className="h-5 w-5 rounded-full"
                  style={{ backgroundColor: preset.value }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-priority-urgent/30 bg-priority-urgent/10 px-3.5 py-2.5 text-sm text-priority-urgent"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      ) : null}

      {state.status === "success" && state.message ? (
        <output className="flex items-center gap-2 rounded-xl border border-priority-chill/30 bg-priority-chill/10 px-3.5 py-2.5 text-sm text-priority-chill">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </output>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto sm:px-6"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Dodawanie...
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" />
            Dodaj kategorię
          </>
        )}
      </button>
    </form>
  );
}
