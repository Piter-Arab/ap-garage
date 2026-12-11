"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { cars, categories, tasks } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export interface TaskMutationResult {
  error: string | null;
}

const MAX_PRICE_GROSZE = 500_000_000;

const prioritySchema = z.enum(["chill", "mid", "urgent"]);

const taskBaseSchema = z.object({
  categoryId: z.string().uuid("Wybierz poprawną kategorię."),
  title: z
    .string()
    .trim()
    .min(2, "Nazwa pozycji musi mieć minimum 2 znaki.")
    .max(120, "Nazwa pozycji może mieć maksymalnie 120 znaków."),
  notes: z
    .string()
    .trim()
    .max(1000, "Notatka może mieć maksymalnie 1000 znaków.")
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null)),
  priceGrosze: z
    .number()
    .int("Nieprawidłowy format kwoty.")
    .min(0, "Cena nie może być ujemna.")
    .max(MAX_PRICE_GROSZE, "Kwota przekracza dopuszczalny limit."),
  priority: prioritySchema,
});

const createTaskSchema = taskBaseSchema.extend({
  carId: z.string().uuid("Nieprawidłowe ID auta."),
});

const updateTaskSchema = taskBaseSchema.extend({
  taskId: z.string().uuid("Nieprawidłowe ID zadania."),
  isDone: z.boolean(),
});

const toggleTaskSchema = z.object({
  taskId: z.string().uuid("Nieprawidłowe ID zadania."),
  isDone: z.boolean(),
});

const deleteTaskSchema = z.object({
  taskId: z.string().uuid("Nieprawidłowe ID zadania."),
});

export type CreateTaskInput = z.input<typeof createTaskSchema>;
export type UpdateTaskInput = z.input<typeof updateTaskSchema>;

function revalidateCarViews(username: string, carId: string): void {
  revalidatePath(`/garage/${username}`);
  revalidatePath(`/garage/${username}/car/${carId}`);
}

export async function createTaskAction(
  input: CreateTaskInput,
): Promise<TaskMutationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesja wygasła. Zaloguj się ponownie." };
  }

  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Nieprawidłowe dane pozycji.",
    };
  }

  const [[ownedCar], [existingCategory]] = await Promise.all([
    db
      .select({ id: cars.id })
      .from(cars)
      .where(and(eq(cars.id, parsed.data.carId), eq(cars.userId, user.id)))
      .limit(1),
    db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, parsed.data.categoryId))
      .limit(1),
  ]);

  if (!ownedCar) {
    return { error: "Brak uprawnień do dodawania zadań w tym aucie." };
  }

  if (!existingCategory) {
    return { error: "Wybrana kategoria nie istnieje. Odśwież stronę." };
  }

  await db.insert(tasks).values({
    carId: ownedCar.id,
    categoryId: existingCategory.id,
    title: parsed.data.title,
    notes: parsed.data.notes,
    priceGrosze: parsed.data.priceGrosze,
    priority: parsed.data.priority,
    isDone: false,
  });

  revalidateCarViews(user.username, ownedCar.id);
  return { error: null };
}

export async function toggleTaskAction(
  taskId: string,
  isDone: boolean,
): Promise<TaskMutationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesja wygasła. Zaloguj się ponownie." };
  }

  const parsed = toggleTaskSchema.safeParse({ taskId, isDone });
  if (!parsed.success) {
    return { error: "Nieprawidłowe dane zadania." };
  }

  const [ownedTask] = await db
    .select({
      id: tasks.id,
      carId: tasks.carId,
    })
    .from(tasks)
    .innerJoin(cars, eq(tasks.carId, cars.id))
    .where(and(eq(tasks.id, parsed.data.taskId), eq(cars.userId, user.id)))
    .limit(1);

  if (!ownedTask) {
    return { error: "Brak uprawnień do zmiany tego zadania." };
  }

  await db
    .update(tasks)
    .set({ isDone: parsed.data.isDone })
    .where(eq(tasks.id, ownedTask.id));

  revalidateCarViews(user.username, ownedTask.carId);
  return { error: null };
}

export async function updateTaskAction(
  input: UpdateTaskInput,
): Promise<TaskMutationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesja wygasła. Zaloguj się ponownie." };
  }

  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Nieprawidłowe dane zadania.",
    };
  }

  const [[ownedTask], [existingCategory]] = await Promise.all([
    db
      .select({
        id: tasks.id,
        carId: tasks.carId,
      })
      .from(tasks)
      .innerJoin(cars, eq(tasks.carId, cars.id))
      .where(and(eq(tasks.id, parsed.data.taskId), eq(cars.userId, user.id)))
      .limit(1),
    db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, parsed.data.categoryId))
      .limit(1),
  ]);

  if (!ownedTask) {
    return { error: "Brak uprawnień do edycji tego zadania." };
  }

  if (!existingCategory) {
    return { error: "Wybrana kategoria nie istnieje. Odśwież stronę." };
  }

  await db
    .update(tasks)
    .set({
      categoryId: existingCategory.id,
      title: parsed.data.title,
      notes: parsed.data.notes,
      priceGrosze: parsed.data.priceGrosze,
      priority: parsed.data.priority,
      isDone: parsed.data.isDone,
    })
    .where(eq(tasks.id, ownedTask.id));

  revalidateCarViews(user.username, ownedTask.carId);
  return { error: null };
}

export async function deleteTaskAction(
  taskId: string,
): Promise<TaskMutationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesja wygasła. Zaloguj się ponownie." };
  }

  const parsed = deleteTaskSchema.safeParse({ taskId });
  if (!parsed.success) {
    return { error: "Nieprawidłowe ID zadania." };
  }

  const [ownedTask] = await db
    .select({
      id: tasks.id,
      carId: tasks.carId,
    })
    .from(tasks)
    .innerJoin(cars, eq(tasks.carId, cars.id))
    .where(and(eq(tasks.id, parsed.data.taskId), eq(cars.userId, user.id)))
    .limit(1);

  if (!ownedTask) {
    return { error: "Brak uprawnień do usunięcia tego zadania." };
  }

  await db.delete(tasks).where(eq(tasks.id, ownedTask.id));

  revalidateCarViews(user.username, ownedTask.carId);
  return { error: null };
}
