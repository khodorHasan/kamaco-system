import { CERT_NUMBER_BASE, DEFAULT_PLACE } from "./constants";
import {
  EQUIP_CONFIG,
  GANGWAY_ITEMS,
  type PartDef,
  type SpecField,
} from "./certificate-config";
import type {
  Certificate,
  CertificateInput,
  DynamicPayload,
  GenericRow,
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

export interface ChecklistDraft {
  kind: "CHECKLIST";
  specs: Record<string, string>;
  checklist: Record<number, "carried" | "not_carried" | "not_applicable">;
}

export interface SpecsDraft {
  kind: "SPECS";
  specs: Record<string, string>;
}

export interface ComboDraft {
  kind: "COMBO";
  parts: Record<string, { key: string; [c: string]: string }[]>;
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
  | ChecklistDraft
  | SpecsDraft
  | ComboDraft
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

const mkRow = (p: PartDef, preset: Record<string, string> = {}) =>
  p.columns.reduce(
    (a, c) => ({ ...a, [c.key]: preset[c.key] ?? p.defaults?.[c.key] ?? "" }),
    { key: newKey() } as { key: string; [k: string]: string },
  );

const blank = (f: SpecField[]) =>
  Object.fromEntries(f.map((x) => [x.key, ""])) as Record<string, string>;

export function addPartRow(
  d: ComboDraft,
  equip: string,
  partId: string,
): ComboDraft {
  const c = EQUIP_CONFIG[equip];
  const p =
    c?.kind === "COMBO" ? c.parts.find((x) => x.id === partId) : undefined;
  return p
    ? { ...d, parts: { ...d.parts, [partId]: [...d.parts[partId], mkRow(p)] } }
    : d;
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

    case "CHECKLIST":
      return {
        kind: "CHECKLIST",
        specs: blank(config.specs),
        checklist: Object.fromEntries(
          config.items.map((i) => [i.no, "carried"]),
        ) as ChecklistDraft["checklist"],
      };

    case "SPECS":
      return { kind: "SPECS", specs: blank(config.specs) };

    case "COMBO":
      return {
        kind: "COMBO",
        parts: Object.fromEntries(
          config.parts.map((p) => [
            p.id,
            (p.presets ?? [{}]).map((r) => mkRow(p, r)),
          ]),
        ),
      };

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

    case "CHECKLIST":
      return {
        kind: "CHECKLIST",
        specs: draft.specs,
        checklist: draft.checklist,
      } as unknown as DynamicPayload;

    case "SPECS":
      return {
        kind: "SPECS",
        specs: draft.specs,
      } as unknown as DynamicPayload;

    case "COMBO":
      return {
        kind: "COMBO",
        parts: Object.fromEntries(
          Object.entries(draft.parts).map(([k, rows]) => [
            k,
            rows.map(({ key, ...r }) => r as GenericRow),
          ]),
        ),
      };

    case "GANGWAY":
      return { kind: "GANGWAY", rows: draft.rows };
  }
}

// ─── Row helpers (للاستخدام من الـ modal) ─────────────────────────────────────
type Row = Record<string, string | number>;
const withKey = (r: Row) => ({
  key: newKey(),
  ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)])),
});
const unDash = (v: string) => (v === "—" ? "" : v);

function toDynamicDraft(p: DynamicPayload): DynamicDraft {
  switch (p.kind) {
    case "QTY_ONLY":
      return { kind: "QTY_ONLY", qty: String(p.qty) };
    case "ITEMS_TABLE":
      return { kind: "ITEMS_TABLE", rows: p.rows.map(withKey) };
    case "SETS_CHECKLIST":
      return {
        kind: "SETS_CHECKLIST",
        sets: p.sets.map(withKey),
        checklist: p.checklist,
      };
    case "CHECKLIST":
      return { kind: "CHECKLIST", specs: p.specs, checklist: p.checklist };
    case "SPECS":
      return { kind: "SPECS", specs: p.specs };
    case "COMBO":
      return {
        kind: "COMBO",
        parts: Object.fromEntries(
          Object.entries(p.parts).map(([k, rows]) => [k, rows.map(withKey)]),
        ),
      };
    case "GANGWAY":
      return { kind: "GANGWAY", rows: p.rows };
  }
}

export function draftFromCertificate(c: Certificate): CertificateDraft {
  return {
    day: String(c.day),
    month: String(c.month),
    year: String(c.year),
    certNo: c.certNo,
    orderRef: unDash(c.orderRef),
    place: c.place,
    ship: c.ship,
    flag: unDash(c.flag),
    callSign: unDash(c.callSign),
    imo: unDash(c.imo),
    equip: c.equip,
    showStamp: c.showStamp,
    dynamic: toDynamicDraft(c.dynamic),
  };
}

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
