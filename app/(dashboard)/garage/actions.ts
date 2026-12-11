"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { cars } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { deleteBlobIfManaged } from "@/lib/blob";
import { isPrivateBlobUrl } from "@/lib/blob-url";

export interface CarMutationResult {
  error: string | null;
}

const currentYear = new Date().getFullYear() + 1;

const optionalImageUrlSchema = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null))
  .refine(
    (value) => value === null || isPrivateBlobUrl(value),
    "Nieprawidłowy adres zdjęcia.",
  );

const carPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nazwa auta musi mieć minimum 2 znaki.")
    .max(80, "Nazwa auta może mieć maksymalnie 80 znaków."),
  year: z
    .union([z.number().int(), z.null()])
    .refine(
      (value) => value === null || (value >= 1900 && value <= currentYear),
      `Rocznik musi mieścić się w przedziale 1900–${currentYear}.`,
    ),
  notes: z
    .string()
    .trim()
    .max(500, "Opis może mieć maksymalnie 500 znaków.")
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null)),
  imageUrl: optionalImageUrlSchema,
});

const updateCarSchema = carPayloadSchema.extend({
  carId: z.string().uuid("Nieprawidłowe ID auta."),
});

const deleteCarSchema = z.object({
  carId: z.string().uuid("Nieprawidłowe ID auta."),
});

export type CreateCarInput = z.input<typeof carPayloadSchema>;
export type UpdateCarInput = z.input<typeof updateCarSchema>;

export async function createCarAction(
  input: CreateCarInput,
): Promise<CarMutationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesja wygasła. Zaloguj się ponownie." };
  }

  const parsed = carPayloadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Nieprawidłowe dane auta.",
    };
  }

  await db.insert(cars).values({
    userId: user.id,
    name: parsed.data.name,
    year: parsed.data.year,
    notes: parsed.data.notes,
    imageUrl: parsed.data.imageUrl,
  });

  revalidatePath(`/garage/${user.username}`);
  return { error: null };
}

export async function updateCarAction(
  input: UpdateCarInput,
): Promise<CarMutationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesja wygasła. Zaloguj się ponownie." };
  }

  const parsed = updateCarSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Nieprawidłowe dane auta.",
    };
  }

  const [existingCar] = await db
    .select({ id: cars.id, imageUrl: cars.imageUrl })
    .from(cars)
    .where(and(eq(cars.id, parsed.data.carId), eq(cars.userId, user.id)))
    .limit(1);

  if (!existingCar) {
    return { error: "Brak uprawnień do edycji tego auta." };
  }

  await db
    .update(cars)
    .set({
      name: parsed.data.name,
      year: parsed.data.year,
      notes: parsed.data.notes,
      imageUrl: parsed.data.imageUrl,
    })
    .where(and(eq(cars.id, existingCar.id), eq(cars.userId, user.id)));

  if (existingCar.imageUrl && existingCar.imageUrl !== parsed.data.imageUrl) {
    await deleteBlobIfManaged(existingCar.imageUrl);
  }

  revalidatePath(`/garage/${user.username}`);
  revalidatePath(`/garage/${user.username}/car/${existingCar.id}`);
  return { error: null };
}

export async function deleteCarAction(
  carId: string,
): Promise<CarMutationResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesja wygasła. Zaloguj się ponownie." };
  }

  const parsed = deleteCarSchema.safeParse({ carId });
  if (!parsed.success) {
    return { error: "Nieprawidłowe ID auta." };
  }

  const [deletedCar] = await db
    .delete(cars)
    .where(and(eq(cars.id, parsed.data.carId), eq(cars.userId, user.id)))
    .returning({ id: cars.id, imageUrl: cars.imageUrl });

  if (!deletedCar) {
    return { error: "Nie znaleziono auta lub brak uprawnień do usunięcia." };
  }

  await deleteBlobIfManaged(deletedCar.imageUrl);

  revalidatePath(`/garage/${user.username}`);
  return { error: null };
}
