"use server";

import { count, eq, ilike, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { categories, tasks } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export interface CategoryFormState {
  status: "idle" | "error" | "success";
  message: string | null;
  timestamp?: number;
}

export interface DeleteCategoryResult {
  error: string | null;
}

const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nazwa kategorii musi mieć minimum 2 znaki.")
    .max(30, "Nazwa kategorii może mieć maksymalnie 30 znaków."),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Wybierz poprawny kolor w formacie HEX."),
});

const deleteCategorySchema = z.object({
  categoryId: z.string().uuid("Nieprawidłowe ID kategorii."),
});

const POLISH_CHAR_MAP: Readonly<Record<string, string>> = {
  ą: "a",
  ć: "c",
  ę: "e",
  ł: "l",
  ń: "n",
  ó: "o",
  ś: "s",
  ź: "z",
  ż: "z",
};

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (char) => POLISH_CHAR_MAP[char] ?? char)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const user = await getCurrentUser();
  if (!user?.isAdmin) {
    return { status: "error", message: "Brak uprawnień administratora." };
  }

  const parsed = createCategorySchema.safeParse({
    name: formData.get("name"),
    color: formData.get("color"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Nieprawidłowe dane.",
    };
  }

  const slug = toSlug(parsed.data.name);
  if (slug.length < 2) {
    return {
      status: "error",
      message: "Nazwa musi zawierać co najmniej 2 litery lub cyfry.",
    };
  }

  const [duplicate] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(
      or(ilike(categories.name, parsed.data.name), eq(categories.slug, slug)),
    )
    .limit(1);

  if (duplicate) {
    return {
      status: "error",
      message: "Kategoria o takiej nazwie już istnieje.",
    };
  }

  const existingOrder = await db
    .select({ sortOrder: categories.sortOrder })
    .from(categories);

  const nextSortOrder =
    existingOrder.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1;

  await db.insert(categories).values({
    name: parsed.data.name,
    slug,
    color: parsed.data.color.toLowerCase(),
    sortOrder: nextSortOrder,
  });

  revalidatePath("/admin/categories");
  revalidatePath("/");

  return {
    status: "success",
    message: `Dodano kategorię „${parsed.data.name}”.`,
    timestamp: Date.now(),
  };
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<DeleteCategoryResult> {
  const user = await getCurrentUser();
  if (!user?.isAdmin) {
    return { error: "Brak uprawnień administratora." };
  }

  const parsed = deleteCategorySchema.safeParse({ categoryId });
  if (!parsed.success) {
    return { error: "Nieprawidłowe ID kategorii." };
  }

  const [totalResult, tasksResult] = await Promise.all([
    db.select({ value: count() }).from(categories),
    db
      .select({ value: count() })
      .from(tasks)
      .where(eq(tasks.categoryId, parsed.data.categoryId)),
  ]);

  const totalCategories = totalResult[0]?.value ?? 0;
  const assignedTasks = tasksResult[0]?.value ?? 0;

  if (totalCategories <= 1) {
    return { error: "W aplikacji musi pozostać co najmniej jedna kategoria." };
  }

  if (assignedTasks > 0) {
    return {
      error: `Nie można usunąć kategorii — przypisano do niej zadania (${assignedTasks}).`,
    };
  }

  await db.delete(categories).where(eq(categories.id, parsed.data.categoryId));

  revalidatePath("/admin/categories");
  revalidatePath("/");

  return { error: null };
}
