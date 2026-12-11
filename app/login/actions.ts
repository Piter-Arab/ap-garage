"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth";

export interface LoginActionState {
  error: string | null;
}

const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Podaj login.")
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Podaj hasło."),
});

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Nieprawidłowe dane logowania.",
    };
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, parsed.data.username))
    .limit(1);

  if (!user) {
    return { error: "Nieprawidłowy login lub hasło." };
  }

  const isPasswordValid = await bcrypt.compare(
    parsed.data.password,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    return { error: "Nieprawidłowy login lub hasło." };
  }

  await setSessionCookie({
    userId: user.id,
    username: user.username,
    isAdmin: user.isAdmin,
  });

  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
