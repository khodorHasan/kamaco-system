export const EQUIPMENT_TYPES = [
  "PFE",
  "CYLS SET",
  "CYA BA SET",
  "BA CO2 SYSTEM",
  "CYL 1",
  "CYL 2",
  "CYL EEBD SET",
  "EEBD",
  "GANGWAY CH",
  "SUIT DANG",
  "F.HOSE",
  "EMB LADER",
  "F.BLANKET",
  "FS IS L.J",
  "LIFEUBOY PL P.F.E",
  "FIRE ALARM SYSTEM",
  "FOAM APPLICATOR",
  "MEDICAL OXYGEN CYL",
  "MEDICAL OXYGEN SET",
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
  "CYL EEBD SET": "badge-eebd",
  "BA CO2 SYSTEM": "badge-co2",
  "CYLS SET": "badge-co2",
};
