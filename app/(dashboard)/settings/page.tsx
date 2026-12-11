import { ArrowLeft, Shield, User } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { requireAuth } from "@/lib/auth";
import { ChangePasswordForm } from "./change-password-form";

async function SettingsContent() {
  const user = await requireAuth();

  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-subtle bg-surface px-3.5 text-sm text-secondary transition-colors hover:border-strong hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Powrót
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-subtle bg-surface px-3 py-1 text-xs font-mono text-secondary">
          {user.isAdmin ? (
            <Shield className="h-3.5 w-3.5 text-priority-mid" />
          ) : (
            <User className="h-3.5 w-3.5 text-muted" />
          )}
          {user.username}
        </span>
      </div>

      <section className="space-y-5 rounded-2xl border border-subtle bg-elevated p-6">
        <div>
          <h1 className="text-lg font-semibold text-primary">
            Ustawienia konta
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Zmień hasło dostępu dla konta{" "}
            <span className="font-mono text-primary">{user.username}</span>.
          </p>
        </div>

        <ChangePasswordForm />
      </section>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="py-2 sm:py-4">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-lg animate-pulse space-y-4">
            <div className="h-11 w-28 rounded-xl bg-surface" />
            <div className="h-80 rounded-2xl bg-surface" />
          </div>
        }
      >
        <SettingsContent />
      </Suspense>
    </div>
  );
}
