import type { CertSummary, Vessel } from "./types";
import { MONTH_SHORT } from "./constants";
import { formatCertDate } from "./utils";

export interface DashboardStats {
  total: number;
  vessels: number;
  thisMonth: number;
  monthLabel: string;
}

export function computeDashboardStats(
  certs: CertSummary[],
  now: Date,
): DashboardStats {
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  return {
    total: certs.length,
    vessels: new Set(certs.map((c) => c.ship)).size,
    thisMonth: certs.filter((c) => c.month === month && c.year === year).length,
    monthLabel: `${MONTH_SHORT[month - 1]} ${year}`,
  };
}

const dateKey = (c: CertSummary) => c.year * 10000 + c.month * 100 + c.day;

/** Groups CertSummarys by vessel, tracking the most recent service date for each. */
export function buildVessels(certs: CertSummary[]): Vessel[] {
  const vessels = new Map<string, Vessel>();
  for (const c of certs) {
    const key = dateKey(c);
    const existing = vessels.get(c.ship);
    if (!existing) {
      vessels.set(c.ship, {
        name: c.ship,
        flag: c.flag,
        callSign: c.callSign,
        imo: c.imo,
        count: 1,
        lastService: formatCertDate(c.day, c.month, c.year),
        lastServiceKey: key,
      });
      continue;
    }
    existing.count += 1;
    if (key > existing.lastServiceKey) {
      existing.lastServiceKey = key;
      existing.lastService = formatCertDate(c.day, c.month, c.year);
    }
  }
  return [...vessels.values()];
}
