import { CERT_NUMBER_BASE, DEFAULT_PLACE } from "./constants";
import {
  EQUIP_CONFIG,
  GANGWAY_ITEMS,
  CO2_CHECKLIST,
  CO2_SPEC_FIELDS,
} from "./certificate-config";
import type {
  CertificateInput,
  DynamicPayload,
  GenericRow,
  SetsChecklistPayload,
  CO2Payload,
  GangwayPayload,
} from "./types";

// ─── Draft types ──────────────────────────────────────────────────────────────

export type DraftTextField =
  | "day"
  | "month"
  | "year"
  | "certNo"
  | "orderRef"
  | "place"
  | "ship"
  | "flag"
  | "callSign"
  | "imo"
  | "equip";

// Dynamic draft mirrors DynamicPayload but everything is strings for form inputs

export interface QtyOnlyDraft {
  kind: "QTY_ONLY";
  qty: string;
}

export interface ItemsTableDraft {
  kind: "ITEMS_TABLE";
  rows: { key: string; [col: string]: string }[];
}

export interface SetsChecklistDraft {
  kind: "SETS_CHECKLIST";
  sets: { key: string; [col: string]: string }[];
  checklist: Record<number, Record<string, boolean>>;
}

export interface CO2Draft {
  kind: "CO2";
  specs: Record<string, string>;
  checklist: Record<number, "carried" | "not_carried" | "not_applicable">;
}

export interface GangwayDraft {
  kind: "GANGWAY";
  rows: Record<
    string,
    { condition: string; replacedParts: string; remarks: string }
  >;
}

export type DynamicDraft =
  | QtyOnlyDraft
  | ItemsTableDraft
  | SetsChecklistDraft
  | CO2Draft
  | GangwayDraft;

export interface CertificateDraft {
  day: string;
  month: string;
  year: string;
  certNo: string;
  orderRef: string;
  place: string;
  ship: string;
  flag: string;
  callSign: string;
  imo: string;
  equip: string;
  dynamic: DynamicDraft | null;
  showStamp: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

let rowSeq = 0;
function newKey() {
  return `r-${++rowSeq}`;
}

export function createEmptyDynamic(equip: string): DynamicDraft | null {
  const config = EQUIP_CONFIG[equip];
  if (!config) return null;

  switch (config.kind) {
    case "QTY_ONLY":
      return { kind: "QTY_ONLY", qty: "1" };

    case "ITEMS_TABLE": {
      const emptyRow = config.columns.reduce(
        (acc, col) => ({ ...acc, [col.key]: "" }),
        { key: newKey() } as { key: string; [k: string]: string },
      );
      return { kind: "ITEMS_TABLE", rows: [emptyRow] };
    }

    case "SETS_CHECKLIST":
      return {
        kind: "SETS_CHECKLIST",
        sets: [
          {
            key: newKey(),
            setNo: "01",
            make: "",
            type: "",
            serial: "",
            capacity: "",
          },
        ],
        checklist: {},
      };

    case "CO2": {
      const specs = CO2_SPEC_FIELDS.reduce(
        (acc, f) => ({ ...acc, [f.key]: "" }),
        {} as Record<string, string>,
      );
      const checklist = CO2_CHECKLIST.reduce(
        (acc, item) => ({ ...acc, [item.no]: "carried" as const }),
        {} as CO2Draft["checklist"],
      );
      return { kind: "CO2", specs, checklist };
    }

    case "GANGWAY": {
      const rows = GANGWAY_ITEMS.reduce(
        (acc, item) => ({
          ...acc,
          [item.label]: { condition: "✓", replacedParts: "X", remarks: "" },
        }),
        {} as GangwayDraft["rows"],
      );
      return { kind: "GANGWAY", rows };
    }
  }
}

export function createDraft(
  now: Date,
  existingCertCount: number,
): CertificateDraft {
  return {
    day: String(now.getDate()),
    month: String(now.getMonth() + 1),
    year: String(now.getFullYear()),
    certNo: `${CERT_NUMBER_BASE + existingCertCount}/${now.getFullYear()}`,
    orderRef: "",
    place: DEFAULT_PLACE,
    ship: "",
    flag: "",
    callSign: "",
    imo: "",
    equip: "",
    dynamic: null,
    showStamp: true,
  };
}

// ─── Conversion to CertificateInput ──────────────────────────────────────────

export function toCertificateInput(
  draft: CertificateDraft,
): CertificateInput | null {
  if (!draft.dynamic) return null;

  const now = new Date();
  const text = (v: string, fallback = "—") => v.trim() || fallback;
  const int = (v: string, fallback: number) => {
    const n = parseInt(v, 10);
    return isFinite(n) ? n : fallback;
  };

  const dynamic = toDynamicPayload(draft.dynamic);
  if (!dynamic) return null;

  return {
    day: int(draft.day, now.getDate()),
    month: int(draft.month, now.getMonth() + 1),
    year: int(draft.year, now.getFullYear()),
    certNo: draft.certNo.trim(),
    ship: draft.ship.trim(),
    orderRef: text(draft.orderRef),
    place: text(draft.place, DEFAULT_PLACE),
    flag: text(draft.flag),
    callSign: text(draft.callSign),
    imo: text(draft.imo),
    equip: text(draft.equip),
    dynamic,
    showStamp: draft.showStamp,
  };
}

function toDynamicPayload(draft: DynamicDraft): DynamicPayload | null {
  switch (draft.kind) {
    case "QTY_ONLY":
      return {
        kind: "QTY_ONLY",
        qty: Math.max(1, parseInt(draft.qty, 10) || 1),
      };

    case "ITEMS_TABLE":
      return {
        kind: "ITEMS_TABLE",
        rows: draft.rows.map(({ key, ...rest }) => rest as GenericRow),
      };

    case "SETS_CHECKLIST":
      return {
        kind: "SETS_CHECKLIST",
        sets: draft.sets.map(({ key, ...rest }) => rest as GenericRow),
        checklist: draft.checklist,
      };

    case "CO2":
      return { kind: "CO2", specs: draft.specs, checklist: draft.checklist };

    case "GANGWAY":
      return { kind: "GANGWAY", rows: draft.rows };
  }
}

// ─── Row helpers (للاستخدام من الـ modal) ─────────────────────────────────────

export function addTableRow(
  draft: ItemsTableDraft,
  equip: string,
): ItemsTableDraft {
  const config = EQUIP_CONFIG[equip];
  if (config?.kind !== "ITEMS_TABLE") return draft;
  const emptyRow = config.columns.reduce(
    (acc, col) => ({ ...acc, [col.key]: "" }),
    { key: newKey() } as { key: string; [k: string]: string },
  );
  return { ...draft, rows: [...draft.rows, emptyRow] };
}

export function addSet(draft: SetsChecklistDraft): SetsChecklistDraft {
  const setNo = String(draft.sets.length + 1).padStart(2, "0");
  return {
    ...draft,
    sets: [
      ...draft.sets,
      { key: newKey(), setNo, make: "", type: "", serial: "", capacity: "" },
    ],
  };
}
