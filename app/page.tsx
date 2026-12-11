import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireAuth } from "@/lib/auth";

async function HomeRedirect() {
  const user = await requireAuth();
  if (user.isAdmin) {
    redirect("/admin/categories");
  }
  redirect(`/garage/${user.username}`);
  return <></>;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center bg-primary">
          <div className="h-8 w-8 animate-pulse rounded-full bg-surface" />
        </div>
      }
    >
      <HomeRedirect />
    </Suspense>
  );
}
