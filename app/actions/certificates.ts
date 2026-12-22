"use server";
import { updateTag, revalidatePath } from "next/cache";
import { sb } from "@/lib/supabase-admin";
import { requireUser } from "@/lib/auth";
import { certificateInputSchema } from "@/lib/validation";
import {
  addCertificate,
  getCertificate,
  updateCertificate as dbUpdate,
  deleteCertificate as dbDelete,
} from "@/lib/store";
import { getHeaderSettings } from "@/lib/header-settings";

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
  await requireUser();

  try {
    await dbDelete(id);
    await notify(id);
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Could not delete certificate" };
  }
}

export async function createCertificate(input: unknown) {
  await requireUser();
  const parsed = certificateInputSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid certificate data",
    };

  try {
    const header = await getHeaderSettings();
    const id = await addCertificate({
      ...parsed.data,
      issuedBy: "System",
      header,
    });
    updateTag("certs");
    await sb.channel("certs").httpSend("changed", { id });
    return { ok: true as const, id };
  } catch (e) {
    console.error("[certificates] create failed:", e);
    const code = (e as { code?: string } | null)?.code;
    if (code === "23505") {
      return {
        ok: false as const,
        error:
          "This certificate number already exists. Use a different number.",
      };
    }
    return { ok: false as const, error: "Could not save certificate" };
  }
}
export async function fetchCertificate(id: string) {
  await requireUser();
  try {
    const cert = await getCertificate(id);
    if (!cert) return { ok: false as const, error: "Certificate not found" };
    return { ok: true as const, cert };
  } catch {
    return { ok: false as const, error: "Could not load certificate" };
  }
}
