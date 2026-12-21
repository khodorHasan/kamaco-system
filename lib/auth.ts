import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import type { PublicUser } from "./types";

/** Returns the signed-in user, or null when there is no valid session. */
export async function getCurrentUser(): Promise<PublicUser | null> {
  const session = await getSession();
  return session ? { name: session.name, sessionId: session.id } : null;
}

/** Use in server components and actions that require sign-in. Redirects to /login otherwise. */
export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
