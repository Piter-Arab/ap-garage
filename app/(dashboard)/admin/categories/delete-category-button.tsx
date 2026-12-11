"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteCategoryAction } from "./actions";

interface DeleteCategoryButtonProps {
  categoryId: string;
  categoryName: string;
  disabled: boolean;
  disabledReason?: string;
}

export function DeleteCategoryButton({
  categoryId,
  categoryName,
  disabled,
  disabledReason,
}: DeleteCategoryButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteCategoryAction(categoryId);
      if (result.error) {
        setError(result.error);
        setConfirming(false);
      }
    });
  }

  if (disabled) {
    return (
      <span
        title={disabledReason}
        className="inline-flex h-11 items-center rounded-xl border border-subtle bg-surface px-3 text-xs text-muted"
      >
        {disabledReason ?? "Zablokowana"}
      </span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      {confirming ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => setConfirming(false)}
            className="h-11 rounded-xl border border-subtle bg-surface px-3 text-xs font-medium text-secondary hover:border-strong hover:text-primary"
          >
            Anuluj
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-priority-urgent px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "Potwierdź"
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-label={`Usuń kategorię ${categoryName}`}
          onClick={() => setConfirming(true)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-subtle bg-surface text-secondary transition-colors hover:border-priority-urgent/40 hover:bg-priority-urgent/10 hover:text-priority-urgent"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}

      {error ? (
        <p role="alert" className="text-xs text-priority-urgent">
          {error}
        </p>
      ) : null}
    </div>
  );
}
