"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addCertificate } from "@/lib/store";
import { certificateInputSchema } from "@/lib/validation";

export type CreateCertificateResult = { ok: true; id: string } | { ok: false; error: string };

/**
 * Validates and stores a new certificate.
 * The issuer is taken from the session, never from the client payload.
 */
export async function createCertificate(input: unknown): Promise<CreateCertificateResult> {
  const user = await requireUser();

  const parsed = certificateInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid certificate data" };
  }

  const cert = addCertificate({ ...parsed.data, issuedBy: user.name });
  revalidatePath("/", "layout");
  return { ok: true, id: cert.id };
}
