import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_TTL_MS } from "@/lib/constants";
import { generateSessionToken, hashAdminSessionToken, isAdminConfigured } from "@/lib/crypto";
import {
  createAdminSessionRecord,
  deleteAdminSessionByHash,
  getAdminSessionByHash,
} from "@/lib/db/queries";

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

function clearAdminCookie(
  jar: Awaited<ReturnType<typeof cookies>>
): void {
  jar.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}

export async function createAdminSession(): Promise<void> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_MS);
  await createAdminSessionRecord({
    tokenHash: hashAdminSessionToken(token),
    expiresAt,
  });
  const jar = await cookies();
  jar.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return false;
  const session = await getAdminSessionByHash(hashAdminSessionToken(token));
  return Boolean(session);
}

export async function requireAdminSession(): Promise<void> {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
}

export async function destroyAdminSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (token) {
    await deleteAdminSessionByHash(hashAdminSessionToken(token));
  }
  clearAdminCookie(jar);
}
