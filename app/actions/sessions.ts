"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  destroySession,
  revokeAllSessions,
  revokeSessionById,
} from "@/lib/session";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function endSession(formData: FormData): Promise<void> {
  const me = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!UUID_RE.test(id)) return;

  if (id === me.sessionId) {
    await destroySession();
    redirect("/login");
  }

  await revokeSessionById(id);
  revalidatePath("/dashboard/employees");
}

/** Emergency: signs everyone out, including the person pressing it. */
export async function endAllSessions(): Promise<void> {
  await requireUser();
  await revokeAllSessions();
  await destroySession();
  redirect("/login");
}
