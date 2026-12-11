import type { ReactNode } from "react";
import { Suspense } from "react";
import { DashboardNav } from "./dashboard-nav";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-primary">
      <Suspense
        fallback={
          <div className="h-14 border-b border-subtle bg-primary sm:h-16" />
        }
      >
        <DashboardNav />
      </Suspense>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pt-7 md:pb-10 lg:px-8">
        {children}
      </main>
    </div>
  );
}
