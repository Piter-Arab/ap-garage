import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { DashboardNavClient } from "./dashboard-nav-client";

export async function DashboardNav() {
  const [currentUser, regularUsers] = await Promise.all([
    requireAuth(),
    db
      .select({
        id: users.id,
        username: users.username,
      })
      .from(users)
      .where(eq(users.isAdmin, false))
      .orderBy(asc(users.username)),
  ]);

  const orderedGarageUsers = currentUser.isAdmin
    ? regularUsers
    : [
        ...regularUsers.filter((u) => u.id === currentUser.id),
        ...regularUsers.filter((u) => u.id !== currentUser.id),
      ];

  return (
    <DashboardNavClient
      currentUser={currentUser}
      garageUsers={orderedGarageUsers}
    />
  );
}
