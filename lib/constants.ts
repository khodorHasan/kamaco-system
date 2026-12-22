export const EQUIPMENT_TYPES = [
  "CYLS",
  "CYL",
  "CO2 SYSTEM",
  "PFE",
  "EEBD",
  "GANGWAY CH",
  "IMMERSION SUIT",
  "LIFE JACKET",
  "FIREMAN SUIT",
  "LSA",
  "LIFEBUOY",
  "EMB LADDER",
  "PILOT LADDER",
  "PILOT & EMB LADDER",
  "F.HOSE",
  "F.BLANKET",
  "FIRE ALARM SYSTEM",
  "FOAM APPLICATOR",
  "MEDICAL OXYGEN",
] as const;

export const EXTINGUISHER_TYPES = ["D.P", "CO2", "F", "EEBD", "Halon"] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const DEFAULT_PLACE = "BEIRUT-LEBANON";

/** Certificate numbers start at this sequence base, plus the number of existing certificates. */
export const CERT_NUMBER_BASE = 3000;

/** Badge class per equipment type, matching the prototype colours. */
export const EQUIPMENT_BADGE: Record<string, string> = {
  PFE: "badge-pfe",
  EEBD: "badge-eebd",
  "F.HOSE": "badge-dcp",
  "CO2 SYSTEM": "badge-co2",
  CYLS: "badge-co2",
};
