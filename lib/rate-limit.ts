import "server-only";
import { sb } from "./supabase-admin";

const WINDOW_MS = 15 * 60_000;
const MAX_PER_IP = 5;
const MAX_GLOBAL = 40;

async function countFailures(ip?: string): Promise<number> {
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  let query = sb
    .from("login_failures")
    .select("id", { count: "exact" })
    .gt("created_at", since)
    .limit(1);
  if (ip) query = query.eq("ip", ip);

  const { count, error } = await query;
  if (error) {
    throw new Error(
      `login_failures query failed: ${error.message || error.code || error.details || "unknown"}`,
    );
  }
  return count ?? 0;
}

export async function isLoginBlocked(ip: string): Promise<boolean> {
  const [perIp, global] = await Promise.all([
    countFailures(ip),
    countFailures(),
  ]);
  return perIp >= MAX_PER_IP || global >= MAX_GLOBAL;
}

export async function recordLoginFailure(ip: string): Promise<void> {
  const { error } = await sb.from("login_failures").insert({ ip });
  if (error) {
    throw new Error(
      `login_failures insert failed: ${error.message || error.code || error.details || "unknown"}`,
    );
  }
}
