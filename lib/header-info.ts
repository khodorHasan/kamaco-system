export interface HeaderInfo {
  company: string;
  tagline: string;
  line1: string;
  line2: string;
  mobile: string;
  fax: string;
  email: string;
}

/** The original header. Certificates without a stored header keep showing this. */
export const DEFAULT_HEADER: HeaderInfo = {
  company: "KAMACO S.A.R.L",
  tagline: "AUTHORIZED MARINE FIRE FIGHTING SERVICE STATION",
  line1: "ABDEH · North Lebanon · Next to Al-Thikah Roasteries · R/C 4708/90",
  line2: "EL MINA · Corniche El Baher · El Mechti Street · Abdou Center",
  mobile: "00.961.3.204.043",
  fax: "00.961.6.200.855",
  email: "Kamaco_marineservice@hotmail.com",
};
