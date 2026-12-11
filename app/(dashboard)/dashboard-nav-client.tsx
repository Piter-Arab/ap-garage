"use client";

import { CarFront, LogOut, Settings, Shield, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/login/actions";
import type { AuthUser } from "@/lib/auth";

interface GarageNavItem {
  id: string;
  username: string;
}

interface DashboardNavClientProps {
  currentUser: AuthUser;
  garageUsers: readonly GarageNavItem[];
}

export function DashboardNavClient({
  currentUser,
  garageUsers,
}: DashboardNavClientProps) {
  const pathname = usePathname();
  const homeHref = currentUser.isAdmin
    ? "/admin/categories"
    : `/garage/${currentUser.username}`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-subtle bg-primary/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link
            href={homeHref}
            className="flex shrink-0 items-center gap-2.5 text-primary transition-opacity hover:opacity-85"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-strong bg-surface">
              <CarFront className="h-4 w-4 text-primary" />
            </span>
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              AP Garage
            </span>
          </Link>

          <nav
            aria-label="Garaże"
            className="hidden items-center gap-1 rounded-xl border border-subtle bg-surface p-1 md:flex"
          >
            {garageUsers.map((garage) => {
              const href = `/garage/${garage.username}`;
              const isActive =
                pathname === href || pathname.startsWith(`${href}/`);
              const isOwn = garage.id === currentUser.id;

              return (
                <Link
                  key={garage.id}
                  href={href}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-secondary hover:bg-hover hover:text-primary"
                  }`}
                >
                  <span className="font-mono">{garage.username}</span>
                  {isOwn ? (
                    <span
                      className={`text-[10px] uppercase tracking-wider ${
                        isActive ? "opacity-75" : "text-muted"
                      }`}
                    >
                      · Ty
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {currentUser.isAdmin ? (
              <Link
                href="/admin/categories"
                aria-label="Zarządzaj kategoriami"
                className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
                  pathname.startsWith("/admin")
                    ? "border-priority-mid/40 bg-priority-mid/15 text-priority-mid"
                    : "border-subtle bg-surface text-secondary hover:border-strong hover:text-primary"
                }`}
              >
                <Tags className="h-4 w-4" />
                <span className="hidden sm:inline">Kategorie</span>
              </Link>
            ) : null}

            <Link
              href="/settings"
              aria-label="Ustawienia konta"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors sm:w-auto sm:gap-1.5 sm:px-3 ${
                pathname.startsWith("/settings")
                  ? "border-strong bg-hover text-primary"
                  : "border-subtle bg-surface text-secondary hover:border-strong hover:text-primary"
              }`}
            >
              {currentUser.isAdmin ? (
                <Shield className="h-4 w-4 text-priority-mid sm:hidden" />
              ) : (
                <Settings className="h-4 w-4" />
              )}
              <span className="hidden font-mono text-xs sm:inline">
                {currentUser.username}
              </span>
            </Link>

            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Wyloguj się"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-subtle bg-surface text-secondary transition-colors hover:border-strong hover:text-primary"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <nav
        aria-label="Przełącz garaż"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-subtle bg-primary/95 px-3 py-2 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto flex max-w-md items-center gap-1.5 overflow-x-auto">
          {garageUsers.map((garage) => {
            const href = `/garage/${garage.username}`;
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);
            const isOwn = garage.id === currentUser.id;

            return (
              <Link
                key={garage.id}
                href={href}
                className={`flex h-11 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-xl px-3 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "border border-subtle bg-surface text-secondary active:bg-hover"
                }`}
              >
                <span className="font-mono">{garage.username}</span>
                {isOwn ? (
                  <span
                    className={`text-[10px] ${
                      isActive ? "opacity-75" : "text-muted"
                    }`}
                  >
                    (Ty)
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
