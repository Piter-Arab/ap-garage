import { jwtVerify, SignJWT } from "jose";
import { z } from "zod";

export const SESSION_COOKIE_NAME = "ap_garage_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 dni

const sessionPayloadSchema = z.object({
  userId: z.string().uuid(),
  username: z.string().min(1),
  isAdmin: z.boolean(),
});

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Brak poprawnej zmiennej AUTH_SECRET (minimum 32 znaki).");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: SessionPayload,
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
    });
    const parsed = sessionPayloadSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
