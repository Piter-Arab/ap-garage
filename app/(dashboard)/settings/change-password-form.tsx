"use client";

import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { type ChangePasswordState, changePasswordAction } from "./actions";

const initialState: ChangePasswordState = {
  status: "idle",
  message: null,
};

export function ChangePasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    changePasswordAction,
    initialState,
  );

  useEffect(() => {
    if (state.status === "success" && state.timestamp) {
      formRef.current?.reset();
    }
  }, [state.status, state.timestamp]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="currentPassword"
          className="block text-xs font-medium uppercase tracking-wider text-secondary"
        >
          Obecne hasło
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          disabled={isPending}
          className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 text-sm text-primary focus:border-strong focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="newPassword"
          className="block text-xs font-medium uppercase tracking-wider text-secondary"
        >
          Nowe hasło
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          disabled={isPending}
          placeholder="Minimum 8 znaków"
          className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 text-sm text-primary placeholder:text-muted focus:border-strong focus:outline-none disabled:opacity-50"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirmPassword"
          className="block text-xs font-medium uppercase tracking-wider text-secondary"
        >
          Powtórz nowe hasło
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          disabled={isPending}
          className="h-11 w-full rounded-xl border border-subtle bg-surface px-3.5 text-sm text-primary focus:border-strong focus:outline-none disabled:opacity-50"
        />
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
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Zapisywanie...
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Zmień hasło
          </>
        )}
      </button>
    </form>
  );
}
