import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { sb } from "./supabase-admin";
import { SESSION_COOKIE } from "./session-config";
import { connection } from "next/server";

const DAY_MS = 86_400_000;
const IDLE_MS = 7 * DAY_MS; // no activity for 7 days -> expired
const ABSOLUTE_MS = 30 * DAY_MS; // hard cap, even if always active
const TOUCH_MS = 2 * 60_000; // write last_seen at most every 2 minutes

const IS_PROD = process.env.NODE_ENV === "production";
const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
const COLUMNS = "id,name,device,ip,created_at,last_seen_at";

export interface SessionInfo {
  id: string;
  name: string;
  device: string;
  ip: string;
  createdAt: string;
  lastSeenAt: string;
}

interface SessionRow {
  id: string;
  name: string;
  device: string;
  ip: string;
  created_at: string;
  last_seen_at: string;
}

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const toInfo = (r: SessionRow): SessionInfo => ({
  id: r.id,
  name: r.name,
  device: r.device,
  ip: r.ip,
  createdAt: r.created_at,
  lastSeenAt: r.last_seen_at,
});

function isLive(row: SessionRow, now: number): boolean {
  return (
    now - Date.parse(row.last_seen_at) < IDLE_MS &&
    now - Date.parse(row.created_at) < ABSOLUTE_MS
  );
}

const cookieBase = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax" as const,
  path: "/",
};

/** Creates a session row and sets the cookie (a fresh random token on every login). */
export async function createSession(input: {
  name: string;
  device: string;
  ip: string;
}): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const { error } = await sb.from("sessions").insert({
    token_hash: hashToken(token),
    name: input.name,
    device: input.device,
    ip: input.ip,
  });
  if (error) throw error;

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    ...cookieBase,
    maxAge: ABSOLUTE_MS / 1000,
  });
}

/** Deduplicated per request: layout + page + actions share one DB lookup. */
export const getSession = cache(async (): Promise<SessionInfo | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || !TOKEN_RE.test(token)) return null;

  const { data, error } = await sb
    .from("sessions")
    .select(COLUMNS)
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const row = data as SessionRow;
  const now = Date.now();

  if (!isLive(row, now)) {
    await sb.from("sessions").delete().eq("id", row.id);
    return null;
  }

  if (now - Date.parse(row.last_seen_at) > TOUCH_MS) {
    const iso = new Date(now).toISOString();
    await sb.from("sessions").update({ last_seen_at: iso }).eq("id", row.id);
    row.last_seen_at = iso;
  }

  return toInfo(row);
});

/** Ends the current browser's session: deletes the row and clears the cookie. */
export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token && TOKEN_RE.test(token)) {
    await sb.from("sessions").delete().eq("token_hash", hashToken(token));
  }
  // Set with the same attributes (incl. Secure) so the browser accepts the removal.
  jar.set(SESSION_COOKIE, "", { ...cookieBase, maxAge: 0 });
}

export async function listActiveSessions(): Promise<SessionInfo[]> {
  await connection();
  const now = Date.now();
  const { data, error } = await sb
    .from("sessions")
    .select(COLUMNS)
    .gt("last_seen_at", new Date(now - IDLE_MS).toISOString())
    .gt("created_at", new Date(now - ABSOLUTE_MS).toISOString())
    .order("last_seen_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as SessionRow[]).map(toInfo);
}

export async function revokeSessionById(id: string): Promise<void> {
  const { error } = await sb.from("sessions").delete().eq("id", id);
  if (error) throw error;
}

export async function revokeAllSessions(): Promise<void> {
  const { error } = await sb
    .from("sessions")
    .delete()
    .gte("created_at", "1970-01-01T00:00:00Z");
  if (error) throw error;
}

/** Housekeeping, called opportunistically on login. */
export async function purgeExpired(): Promise<void> {
  const now = Date.now();
  await Promise.all([
    sb
      .from("sessions")
      .delete()
      .lt("last_seen_at", new Date(now - IDLE_MS).toISOString()),
    sb
      .from("sessions")
      .delete()
      .lt("created_at", new Date(now - ABSOLUTE_MS).toISOString()),
    sb
      .from("login_failures")
      .delete()
      .lt("created_at", new Date(now - DAY_MS).toISOString()),
  ]);
}
