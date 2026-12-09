"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, destroySession } from "@/lib/session";
import { authenticate, registerDeviceIfMissing } from "@/lib/store";
import { platformFromUserAgent } from "@/lib/utils";

export interface LoginState {
  error?: string;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Enter your username and password" };
  }

  const user = authenticate(username, password);
  if (!user) {
    return { error: "Invalid username or password" };
  }

  const userAgent = (await headers()).get("user-agent") ?? "";
  registerDeviceIfMissing(user.username, `Browser — ${platformFromUserAgent(userAgent)}`);

  await createSession(user.username);
  redirect("/");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
