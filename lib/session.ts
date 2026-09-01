import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/constants";
import { generateSessionToken, hashSessionToken } from "@/lib/crypto";
import {
  createSessionRecord,
  deleteSessionByHash,
  getPageById,
  getSessionByHash,
} from "@/lib/db/queries";
import type { PublicPage } from "@/lib/types";

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

export async function createAuthenticatedSession(pageId: string): Promise<void> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await createSessionRecord({
    pageId,
    tokenHash: hashSessionToken(token),
    expiresAt,
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getAuthenticatedPage(): Promise<PublicPage | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await getSessionByHash(hashSessionToken(token));
  if (!session) return null;
  return getPageById(session.pageId);
}

export async function destroyCurrentSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await deleteSessionByHash(hashSessionToken(token));
  }
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}
