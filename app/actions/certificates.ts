"use server";
import { updateTag, revalidatePath } from "next/cache";
import { sb } from "@/lib/supabase-admin";
import { requireUser } from "@/lib/auth";
import { certificateInputSchema } from "@/lib/validation";
import {
  addCertificate,
  updateCertificate as dbUpdate,
  deleteCertificate as dbDelete,
} from "@/lib/store";

export type CreateCertificateResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

async function notify(id: string) {
  updateTag("certs");
  updateTag(`cert:${id}`);
  try {
    await sb.channel("certs").httpSend("changed", { id });
  } catch {}
}

export async function updateCertificate(input: unknown) {
  const user = await requireUser();
  const parsed = certificateInputSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid certificate data",
    };
  try {
    await dbUpdate({ ...parsed.data, issuedBy: user.name });
    await notify(parsed.data.id);
    return { ok: true as const, id: parsed.data.id };
  } catch {
    return { ok: false as const, error: "Could not update certificate" };
  }
}

export async function removeCertificate(id: string) {
  const user = await requireUser();
  if (user.role !== "Manager")
    return {
      ok: false as const,
      error: "Only managers can delete certificates",
    };
  try {
    await dbDelete(id);
    await notify(id);
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Could not delete certificate" };
  }
}

export async function createCertificate(input: unknown) {
  const user = await requireUser();
  const parsed = certificateInputSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid certificate data",
    };

  try {
    const id = await addCertificate({ ...parsed.data, issuedBy: user.name });
    updateTag("certs"); // الكاش بيتجدد فوراً لهالمستخدم
    await sb.channel("certs").httpSend("changed", { id }); // بلّغ الأجهزة التانية
    return { ok: true as const, id };
  } catch (e) {
    return { ok: false as const, error: "Could not save certificate" };
  }
}
