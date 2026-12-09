import { redirect } from "next/navigation";
import { readSessionUsername } from "./session";
import { findPublicUser } from "./store";
import type { PublicUser } from "./types";

/** Returns the signed-in user, or null when there is no valid session. */
export async function getCurrentUser(): Promise<PublicUser | null> {
  const username = await readSessionUsername();
  if (!username) return null;
  return findPublicUser(username) ?? null;
}

/** Use in server components and actions that require sign-in. Redirects to /login otherwise. */
export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
