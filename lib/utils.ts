import { EQUIPMENT_BADGE, MONTH_SHORT } from "./constants";

export function formatCertDate(day: number, month: number, year: number): string {
  return `${day} ${MONTH_SHORT[month - 1] ?? ""} ${year}`;
}

export function equipmentBadgeClass(equip: string): string {
  return EQUIPMENT_BADGE[equip] ?? "badge-default";
}

/** Derives a short platform label from a User-Agent string, for the device list. */
export function platformFromUserAgent(userAgent: string): string {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "iOS";
  if (/Android/i.test(userAgent)) return "Android";
  if (/Windows/i.test(userAgent)) return "Windows";
  if (/Macintosh|Mac OS X/i.test(userAgent)) return "macOS";
  if (/Linux/i.test(userAgent)) return "Linux";
  return "Unknown";
}
