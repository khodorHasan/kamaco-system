// ─── Column definitions ───────────────────────────────────────────────────────

export interface ColumnDef {
  key: string;
  label: string;
  placeholder?: string;
  inputType?: "text" | "number";
  width?: string; // optional CSS hint
}

const PFE_COLS: ColumnDef[] = [
  { key: "qty", label: "Qty", placeholder: "1", inputType: "number" },
  { key: "hydro", label: "Hydro Test", placeholder: "03/2025" },
  { key: "type", label: "Type", placeholder: "D.P" },
  { key: "pressure", label: "Pressure", placeholder: "(N2)" },
  { key: "capacity", label: "Capacity", placeholder: "06 KGS" },
  { key: "fireClass", label: "Fire Class", placeholder: "A,B,C" },
  { key: "codes", label: "Work Codes", placeholder: "1,6" },
];

const CYLS_COLS: ColumnDef[] = [
  { key: "gasType", label: "Type of Gas", placeholder: "AIR" },
  { key: "serial", label: "Serial No", placeholder: "GR0844 UT" },
  { key: "hydro", label: "Last Hydro", placeholder: "08/2026" },
  { key: "capacity", label: "Capacity LTR", placeholder: "6 LTR" },
  { key: "pressure", label: "Pressure", placeholder: "200 BAR" },
  { key: "temp", label: "Temp °C", placeholder: "28°C" },
  { key: "codes", label: "Work Codes", placeholder: "1.2.3" },
];

const SUIT_COLS: ColumnDef[] = [
  { key: "item", label: "Item No", inputType: "number" },
  {
    key: "manufacturer",
    label: "Manufacturer / D.O.M",
    placeholder: "DONGTAI CITY",
  },
  { key: "approval", label: "Approval", placeholder: "SOLAS" },
  { key: "serial", label: "Serial No", placeholder: "203074" },
  { key: "qty", label: "Qty", placeholder: "1 PCS" },
  { key: "condition", label: "Condition", placeholder: "GOOD" },
];

const LIFEBUOY_COLS: ColumnDef[] = [
  { key: "qty", label: "Qty", placeholder: "02", inputType: "number" },
  { key: "weight", label: "Weight (KG)", placeholder: "4.5" },
];

const HOSE_COLS: ColumnDef[] = [
  { key: "qty", label: "Qty", placeholder: "09", inputType: "number" },
  { key: "size", label: "Size", placeholder: `2"` },
  {
    key: "nozzles",
    label: "Nozzles Qty",
    placeholder: "09",
    inputType: "number",
  },
  { key: "pressure", label: "Pressure (BAR)", placeholder: "8" },
];

// ─── Checklist definitions ────────────────────────────────────────────────────

export type ChecklistRow = string; // label of each inspection item

const BA_CHECKLIST: ChecklistRow[] = [
  "Face Mask",
  "Breathing Valve",
  "Regulator Unit",
  "Hoses",
  "Function Test",
  "Cylinder Service Chart Reference",
];

const EEBD_CHECKLIST: ChecklistRow[] = [
  "Face Mask Checked",
  "Breathing Valve Checked",
  "Regulator Init Checked",
  "Harness Checked",
  "Function Test",
  "Service Label Attached to Equipment",
  "Cylinders Inspected",
  "Cylinders Recharged",
  "Cylinders Hydrotest",
];

// ─── Gangway fixed items ──────────────────────────────────────────────────────

export interface GangwayItem {
  label: string;
  section?: string; // e.g. "WINCH" acts as a sub-header
}

export const GANGWAY_ITEMS: GangwayItem[] = [
  { label: "Treads" },
  { label: "Side Stringers, Cross-Members, Decking, DE" },
  { label: "Support Points (Wheels, Hand Rollers)" },
  { label: "Stanchions, Rigid Handrails, Handropes" },
  { section: "WINCH", label: "Mechanical Part" },
  { label: "Brake Mechanism (Brake Pads, Hand Brake)" },
  { label: "Remote Control System" },
  { label: "Power Supply System" },
];

// ─── CO2 specs ────────────────────────────────────────────────────────────────

export interface CO2SpecField {
  key: string;
  label: string;
  placeholder?: string;
}

export const CO2_SPEC_FIELDS: CO2SpecField[] = [
  { key: "manufacturer", label: "Manufacturer", placeholder: "KIDDE" },
  { key: "mainCylCount", label: "Number of main cylinders", placeholder: "26" },
  {
    key: "mainCylCap",
    label: "Main cylinders capacity (each)",
    placeholder: "45 KGS",
  },
  {
    key: "pilotCylCount",
    label: "Number of pilot cylinders",
    placeholder: "2",
  },
  {
    key: "pilotCylCap",
    label: "Pilot cylinders capacity (each)",
    placeholder: "03 KGS",
  },
  {
    key: "distLines",
    label: "Number of distribution lines",
    placeholder: "01 LINE",
  },
  {
    key: "oldestTestDate",
    label: "Oldest cylinder pressure test date",
    placeholder: "04/2022-12/2022",
  },
  {
    key: "protectedSpace",
    label: "Protected spaces",
    placeholder: "ENGINE ROOM",
  },
  {
    key: "hoseFittedDate",
    label: "Date flexible hoses fitted/renewed",
    placeholder: "12/2022",
  },
];

export const CO2_CHECKLIST: { no: number; description: string }[] = [
  {
    no: 1,
    description:
      "Release controls and distribution valves secured to prevent accidental discharge",
  },
  { no: 2, description: "Contents in main cylinders checked by weighing" },
  {
    no: 3,
    description:
      "Contents in main cylinders checked by liquid level indicator (L.ISN 1678)",
  },
  { no: 4, description: "Contents of pilot cylinders checked" },
  { no: 5, description: "All cylinders valves visually inspected" },
  {
    no: 6,
    description: "All cylinders clamps and connections checked for tightness",
  },
  { no: 7, description: "Manifold visually inspected" },
  {
    no: 8,
    description: "Manifold tested for leakage, by applying dry working air",
  },
  {
    no: 9,
    description: "Main valve and distribution valves visually inspected",
  },
  {
    no: 10,
    description: "Main valve and distribution valves tested for operation",
  },
  { no: 11, description: "Time delay devices tested for correct setting" },
  { no: 12, description: "Remote release system visually inspected" },
  { no: 13, description: "Remote release system tested" },
  {
    no: 14,
    description:
      "Servo tubing/pilot lines pressure tested at maximum working pressure and checked for leakages and blockage",
  },
  {
    no: 15,
    description:
      "Manual pull cables, pulleys, gang releases tested, services and tightened/adjusted as necessary",
  },
  { no: 16, description: "Release stations visually inspected" },
  { no: 17, description: "Warning alarms (audible/visual) tested" },
  { no: 18, description: "Fan stop tested" },
  {
    no: 19,
    description:
      "10% of cylinders and pilot cylinder/s pressure tested every 10 years",
  },
  {
    no: 20,
    description:
      "Distribution lines and nozzles blown through, by applying dry working air",
  },
  { no: 21, description: "All doors, hinges and locks inspected" },
  {
    no: 22,
    description: "All instruction and warning signs on installation inspected",
  },
  {
    no: 23,
    description:
      "All flexible hoses renewed and check valves in manifold visually inspected every 10 years",
  },
  {
    no: 24,
    description:
      "Release controls and distribution valves reconnected and system put back in service",
  },
  { no: 25, description: "Inspection date tags attached" },
];

// ─── Main config ──────────────────────────────────────────────────────────────

interface QtyOnlyConfig {
  kind: "QTY_ONLY";
  unit: string;
  certTitle: string;
}

interface ItemsTableConfig {
  kind: "ITEMS_TABLE";
  columns: ColumnDef[];
  certTitle: string;
}

interface SetsChecklistConfig {
  kind: "SETS_CHECKLIST";
  checklistRows: ChecklistRow[];
  certTitle: string;
}

interface CO2Config {
  kind: "CO2";
  certTitle: string;
}

interface GangwayConfig {
  kind: "GANGWAY";
  certTitle: string;
}

export type EquipConfig =
  | QtyOnlyConfig
  | ItemsTableConfig
  | SetsChecklistConfig
  | CO2Config
  | GangwayConfig;

export const EQUIP_CONFIG: Record<string, EquipConfig> = {
  // ── QTY_ONLY ──
  "F.BLANKET": {
    kind: "QTY_ONLY",
    unit: "PCS",
    certTitle: "CERTIFICATE OF FIRE BLANKET",
  },
  "FS IS L.J": {
    kind: "QTY_ONLY",
    unit: "PCS",
    certTitle: "CERTIFICATE OF LIFE JACKETS",
  },
  "FS IS": {
    kind: "QTY_ONLY",
    unit: "PIECES",
    certTitle: "CERTIFICATE OF FIRE MAN SUITE",
  },
  "EMB LADER": {
    kind: "QTY_ONLY",
    unit: "PCS",
    certTitle: "CERTIFICATE OF PILOT LADDER",
  },

  // ── ITEMS_TABLE ──
  PFE: {
    kind: "ITEMS_TABLE",
    columns: PFE_COLS,
    certTitle: "CERTIFICATE OF FIRE EXTINGUISHERS",
  },
  "CYLS SET": {
    kind: "ITEMS_TABLE",
    columns: PFE_COLS,
    certTitle: "CERTIFICATE OF FIRE EXTINGUISHERS",
  },
  "CYL 1": {
    kind: "ITEMS_TABLE",
    columns: CYLS_COLS,
    certTitle: "BREATHING AIR APPARATUS - DETAILS (SERVICE CHART E)",
  },
  "CYL 2": {
    kind: "ITEMS_TABLE",
    columns: CYLS_COLS,
    certTitle: "BREATHING AIR APPARATUS - DETAILS (SERVICE CHART E)",
  },
  "CYL EEBD SET": {
    kind: "ITEMS_TABLE",
    columns: CYLS_COLS,
    certTitle: "BREATHING AIR APPARATUS - DETAILS (SERVICE CHART E)",
  },
  "SUIT DANG": {
    kind: "ITEMS_TABLE",
    columns: SUIT_COLS,
    certTitle: "CERTIFICATE OF IMMERSION SUITS",
  },
  "LIFEBUOY PL P.F.E": {
    kind: "ITEMS_TABLE",
    columns: LIFEBUOY_COLS,
    certTitle: "CERTIFICATE OF LIFE BUOY",
  },
  "F.HOSE": {
    kind: "ITEMS_TABLE",
    columns: HOSE_COLS,
    certTitle: "CERTIFICATE OF FIRE HOSE",
  },

  // ── SETS_CHECKLIST ──
  "CYA BA SET": {
    kind: "SETS_CHECKLIST",
    checklistRows: BA_CHECKLIST,
    certTitle: "BREATHING APPARATUS - DETAILS (SERVICE CHART E)",
  },
  EEBD: {
    kind: "SETS_CHECKLIST",
    checklistRows: EEBD_CHECKLIST,
    certTitle: "CERTIFICATE OF EMERGENCY ESCAPE BREATHING DEVICE",
  },

  // ── CO2 ──
  "BA CO2 SYSTEM": {
    kind: "CO2",
    certTitle: "HIGH PRESSURE CO2 SYSTEM",
  },

  // ── GANGWAY ──
  "GANGWAY CH": {
    kind: "GANGWAY",
    certTitle: "CERTIFICATE OF ANNUAL INSPECTION / TEST OF GANGYWAY LADDERS",
  },
};
