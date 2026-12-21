/** e.g. "FIREMAN SUIT" + 19/12/2026 -> "FIREMAN-SUIT_2026-12-19" */
export function certFileName(
  equip: string,
  day: number,
  month: number,
  year: number,
): string {
  const safeEquip =
    equip
      .trim()
      .replace(/[\\/:*?"<>|]+/g, "")
      .replace(/\s+/g, "-") || "Certificate";
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${safeEquip}_${year}-${mm}-${dd}`;
}
