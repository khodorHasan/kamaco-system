"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import type { HeaderInfo } from "@/lib/header-info";
import {
  getHeaderSettings,
  headerSchema,
  saveHeaderSettings,
} from "@/lib/header-settings";

export interface SettingsState {
  error?: string;
  saved?: boolean;
}

export async function saveHeader(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const user = await requireUser();
  const parsed = headerSchema.safeParse({
    company: formData.get("company") ?? "",
    tagline: formData.get("tagline") ?? "",
    line1: formData.get("line1") ?? "",
    line2: formData.get("line2") ?? "",
    mobile: formData.get("mobile") ?? "",
    fax: formData.get("fax") ?? "",
    email: formData.get("email") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }
  try {
    await saveHeaderSettings(parsed.data, user.name);
  } catch (e) {
    console.error("[settings] save failed:", e);
    return { error: "Could not save the settings" };
  }
  revalidatePath("/dashboard/settings");
  return { saved: true };
}

/** Used by the new-certificate modal so its preview matches what will be saved. */
export async function fetchHeaderSettings(): Promise<HeaderInfo> {
  await requireUser();
  return getHeaderSettings();
}
