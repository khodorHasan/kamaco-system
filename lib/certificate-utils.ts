import type { Certificate } from "./types";

export function getSerials(c: Pick<Certificate, "dynamic">): string[] {
  const d = c.dynamic;
  const list =
    d.kind === "ITEMS_TABLE"
      ? d.rows
      : d.kind === "SETS_CHECKLIST"
        ? d.sets
        : [];
  return list.map((r) => String(r.serial ?? "").trim()).filter(Boolean);
}

export function serialSummary(c: Pick<Certificate, "dynamic">): string {
  const s = getSerials(c);
  if (s.length === 0) return "";
  return s.length === 1 ? s[0] : `${s[0]} +${s.length - 1}`;
}
