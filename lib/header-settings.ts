import "server-only";
import { z } from "zod";
import { sb } from "./supabase-admin";
import { DEFAULT_HEADER, type HeaderInfo } from "./header-info";

const text = (max: number) => z.string().trim().max(max);

export const headerSchema = z.object({
  company: text(60).min(1, "Company name is required"),
  tagline: text(120),
  line1: text(160),
  line2: text(160),
  mobile: text(60),
  fax: text(60),
  email: text(120),
});

export async function getHeaderSettings(): Promise<HeaderInfo> {
  const { data, error } = await sb
    .from("company_settings")
    .select("header")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  const parsed = headerSchema.safeParse(data?.header);
  return parsed.success ? parsed.data : DEFAULT_HEADER;
}

export async function saveHeaderSettings(
  header: HeaderInfo,
  updatedBy: string,
): Promise<void> {
  const { error } = await sb.from("company_settings").upsert({
    id: 1,
    header,
    updated_at: new Date().toISOString(),
    updated_by: updatedBy,
  });
  if (error) throw error;
}
