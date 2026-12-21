"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { verifyCredentials } from "@/lib/password";
import { isLoginBlocked, recordLoginFailure } from "@/lib/rate-limit";
import { createSession, destroySession, purgeExpired } from "@/lib/session";
import { platformFromUserAgent } from "@/lib/utils";

export interface LoginState {
  error?: string;
  name?: string;
}

const MAX_NAME = 40;
const MIN_NAME = 2;
const FAIL_DELAY_MS = 400;

function cleanName(raw: string): string {
  return raw
    .replace(/\p{Cc}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NAME);
}

function clientIp(h: Headers): string {
  const ip =
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  return ip.slice(0, 64);
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const name = cleanName(String(formData.get("name") ?? ""));

  if (!username || !password) {
    return { error: "Enter your username and password", name };
  }
  if (name.length < MIN_NAME) {
    return { error: "Enter your name", name };
  }

  try {
    const h = await headers();
    const ip = clientIp(h);

    if (await isLoginBlocked(ip)) {
      return {
        error: "Too many failed attempts. Try again in 15 minutes.",
        name,
      };
    }

    const ok = await verifyCredentials(username, password);
    if (!ok) {
      await recordLoginFailure(ip);
      await new Promise((resolve) => setTimeout(resolve, FAIL_DELAY_MS));
      return { error: "Invalid username or password", name };
    }

    await createSession({
      name,
      device: platformFromUserAgent(h.get("user-agent") ?? "").slice(0, 100),
      ip,
    });
    await purgeExpired().catch((e) => console.error("[auth] purge failed:", e));
  } catch (e) {
    console.error("[auth] login failed:", e);
    return { error: "Something went wrong. Please try again.", name };
  }

  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
