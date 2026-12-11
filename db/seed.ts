import bcrypt from "bcryptjs";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

interface SeedUser {
  username: string;
  password: string;
  isAdmin: boolean;
}

interface SeedCategory {
  name: string;
  slug: string;
  color: string;
  sortOrder: number;
}

const INITIAL_USERS: readonly SeedUser[] = [
  { username: "adamch", password: "Dozamiany!", isAdmin: false },
  { username: "piotrb", password: "Dozmiany!", isAdmin: false },
  { username: "adriang", password: "Dozmiany!", isAdmin: false },
  { username: "admin", password: "Ciopuszeczka69!", isAdmin: true },
];

const INITIAL_CATEGORIES: readonly SeedCategory[] = [
  { name: "Audio", slug: "audio", color: "#38bdf8", sortOrder: 1 },
  { name: "Maintenance", slug: "maintenance", color: "#f59e0b", sortOrder: 2 },
  { name: "Visual", slug: "visual", color: "#a855f7", sortOrder: 3 },
];

async function seed(): Promise<void> {
  const [{ db }, { categories, users }] = await Promise.all([
    import("./index"),
    import("./schema"),
  ]);

  console.log("Seedowanie użytkowników...");
  for (const account of INITIAL_USERS) {
    const passwordHash = await bcrypt.hash(account.password, 12);
    await db
      .insert(users)
      .values({
        username: account.username,
        passwordHash,
        isAdmin: account.isAdmin,
      })
      .onConflictDoNothing({ target: users.username });
  }

  console.log("Seedowanie kategorii...");
  for (const category of INITIAL_CATEGORIES) {
    await db
      .insert(categories)
      .values(category)
      .onConflictDoNothing({ target: categories.slug });
  }

  console.log("Seed zakończony pomyślnie.");
}

seed().catch((error: unknown) => {
  console.error("Błąd podczas seedowania:", error);
  process.exit(1);
});
