"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export interface ChangePasswordState {
  status: "idle" | "error" | "success";
  message: string | null;
  timestamp?: number;
}

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Podaj obecne hasło."),
    newPassword: z
      .string()
      .min(8, "Nowe hasło musi mieć minimum 8 znaków.")
      .max(128, "Hasło jest zbyt długie."),
    confirmPassword: z.string().min(1, "Powtórz nowe hasło."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Nowe hasła nie są identyczne.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Nowe hasło musi różnić się od obecnego.",
    path: ["newPassword"],
  });

export async function changePasswordAction(
  _prevState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return {
      status: "error",
      message: "Sesja wygasła. Zaloguj się ponownie.",
    };
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Błąd walidacji formularza.",
    };
  }

  const [dbUser] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, currentUser.id))
    .limit(1);

  if (!dbUser) {
    return { status: "error", message: "Nie znaleziono konta." };
  }

  const isCurrentValid = await bcrypt.compare(
    parsed.data.currentPassword,
    dbUser.passwordHash,
  );

  if (!isCurrentValid) {
    return { status: "error", message: "Obecne hasło jest nieprawidłowe." };
  }

  const nextHash = await bcrypt.hash(parsed.data.newPassword, 12);

  await db
    .update(users)
    .set({ passwordHash: nextHash })
    .where(eq(users.id, dbUser.id));

  return {
    status: "success",
    message: "Hasło zostało pomyślnie zmienione.",
    timestamp: Date.now(),
  };
}
