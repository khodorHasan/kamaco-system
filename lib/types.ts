import type { HeaderInfo } from "./header-info";
// ─── Dynamic payloads ─────────────────────────────────────────────────────────

export interface GenericRow {
  [key: string]: string | number;
}

export interface QtyOnlyPayload {
  kind: "QTY_ONLY";
  qty: number;
}

export interface ItemsTablePayload {
  kind: "ITEMS_TABLE";
  rows: GenericRow[];
}

export interface SetsChecklistPayload {
  kind: "SETS_CHECKLIST";
  // كل set: { setNo, make, type, serial, capacity }
  sets: GenericRow[];
  // checklist: setNo → checklist item label → boolean
  checklist: Record<number, Record<string, boolean>>;
}

export interface ChecklistPayload {
  kind: "CHECKLIST";
  specs: Record<string, string>;
  checklist: Record<number, "carried" | "not_carried" | "not_applicable">;
}

export interface GangwayPayload {
  kind: "GANGWAY";
  // item label → { condition, replacedParts, remarks }
  rows: Record<
    string,
    { condition: string; replacedParts: string; remarks: string }
  >;
}
export interface SpecsPayload {
  kind: "SPECS";
  specs: Record<string, string>;
}
export interface ComboPayload {
  kind: "COMBO";
  parts: Record<string, GenericRow[]>;
}
export type DynamicPayload =
  | QtyOnlyPayload
  | ItemsTablePayload
  | SetsChecklistPayload
  | ChecklistPayload
  | SpecsPayload
  | ComboPayload
  | GangwayPayload;

// ─── Certificate types ────────────────────────────────────────────────────────

export interface CertificateInput {
  day: number;
  month: number;
  year: number;
  certNo: string;
  orderRef: string;
  place: string;
  ship: string;
  flag: string;
  callSign: string;
  imo: string;
  equip: string;
  dynamic: DynamicPayload;
  showStamp: boolean;
}

export interface CertificateDocumentData extends CertificateInput {
  id: string;
  issuedBy: string;
  header?: HeaderInfo | null;
}

export interface Certificate extends CertificateDocumentData {
  createdAt: string;
}

// ─── Unchanged ────────────────────────────────────────────────────────────────

export interface Vessel {
  name: string;
  flag: string;
  callSign: string;
  imo: string;
  count: number;
  lastService: string;
  lastServiceKey: number;
}

export interface PublicUser {
  name: string;
  sessionId: string;
}

export type CertSummary = Pick<
  Certificate,
  | "id"
  | "certNo"
  | "day"
  | "month"
  | "year"
  | "ship"
  | "flag"
  | "callSign"
  | "imo"
  | "equip"
  | "orderRef"
  | "place"
  | "issuedBy"
  | "createdAt"
> & { serials: string[] };
