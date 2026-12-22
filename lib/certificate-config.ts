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
  { key: "hydro", label: "Last Hydrotest Date", placeholder: "08/2026" },
  { key: "capacity", label: "Cyl. Capacity LTR", placeholder: "6 LTR" },
  { key: "pressure", label: "Pressure Reading", placeholder: "200 BAR" },
  { key: "temp", label: "Temp C", placeholder: "28°C" },
  { key: "codes", label: "Working Codes", placeholder: "1.2.3." },
];

const CYL_COLS: ColumnDef[] = [
  { key: "gasType", label: "Type of Cylinder", placeholder: "CO2" },
  { key: "serial", label: "Cylinders Serial No", placeholder: "OM677265" },
  { key: "temp", label: "Temperature (C)", placeholder: "32°C" },
  { key: "hydro", label: "Last Hydrotest Date", placeholder: "12/2022" },
  {
    key: "agent",
    label: "Agent Amount in Cylinder [KG]",
    placeholder: "45 KG",
  },
  { key: "codes", label: "Codes Performed/Recommended", placeholder: "1.8" },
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

export interface SpecField {
  key: string;
  label: string;
  placeholder?: string;
}
export interface ChecklistItem {
  no: number;
  description: string;
}
export interface PartDef {
  id: string;
  title: string;
  columns: ColumnDef[];
  defaults?: Record<string, string>;
  presets?: Record<string, string>[]; // صفوف جاهزة
}

interface Common {
  certTitle: string;
  intro?: string; // {qty} بيتبدّل بالكمية
  introAfter?: boolean; // الجملة تحت الجداول
  outro?: string; // COMBO: نص بعد الجداول (بعد الـ intro إذا كان introAfter)
  validity?: number; // أشهر، الافتراضي 12
}

interface QtyOnlyConfig extends Common {
  kind: "QTY_ONLY";
  unit: string;
  checkedLine?: string;
  guarantee?: string;
}

interface ItemsTableConfig extends Common {
  kind: "ITEMS_TABLE";
  columns: ColumnDef[];
  tableTitle?: string;
  numbered?: boolean; // عمود NO تلقائي
  codesTable?: { title: string; rows: string[][] }; // جدول Working Codes الخاص بالنوع
  note?: string; // سطر تحت الجدول، {key} بياخد من أول صف
  footerExtra?: string; // بيحل مكان النقطة بآخر جملة الصلاحية
  statement?: {
    lines: string[];
    guarantee?: string;
    pad?: string[];
  };
}

interface ChecklistConfig extends Common {
  kind: "CHECKLIST";
  specs: SpecField[];
  items: ChecklistItem[];
  numberedSpecs?: boolean;
  comments?: boolean;
}

interface SetsChecklistConfig extends Common {
  kind: "SETS_CHECKLIST";
  checklistRows: ChecklistRow[];
  compact?: boolean;
}

interface SpecsConfig extends Common {
  kind: "SPECS";
  specs: SpecField[];
}
interface ComboConfig extends Common {
  kind: "COMBO";
  parts: PartDef[];
}
interface GangwayConfig extends Common {
  kind: "GANGWAY";
}

export type EquipConfig =
  | QtyOnlyConfig
  | ItemsTableConfig
  | SetsChecklistConfig
  | ChecklistConfig
  | SpecsConfig
  | ComboConfig
  | GangwayConfig;

const ladderIntro = (name: string) =>
  `This is to certify, that the under specified {qty} PCS ${name} on board, have been Tested and found in satisfactory condition and that the quantity available for use complies for use as per SOLAS Requirements / Chapter II Personal Life - Saving Appliances Resolution MSC.48(66) Testing and Evaluation of Life Saving Appliances Resolution MSC.81(70).`;

const LADDER_GUARANTEE =
  "We guarantee that above mentioned equipment has been left in good working condition on date:";

const QTY_COLS: ColumnDef[] = [
  { key: "qty", label: "Qty", placeholder: "2", inputType: "number" },
];

const EQUIP_CONFIG_BASE: Record<string, EquipConfig> = {
  // ── QTY_ONLY ──
  "F.BLANKET": {
    kind: "ITEMS_TABLE",
    columns: QTY_COLS,
    certTitle: "CERTIFICATE OF FIRE BLANKET",
    intro:
      "{qty} PCS FIRE BLANKET CHECKED. ACCORDING TO SOLAS 74/83, FOUND IN GOOD WORKING CONDITION",
    statement: { pad: ["qty"], lines: [] },
  },
  "EMB LADDER": {
    kind: "ITEMS_TABLE",
    columns: QTY_COLS,
    certTitle: "CERTIFICATE OF EMBARKATION LADDER",
    intro: ladderIntro("EMBARKATION LADDER"),
    statement: {
      pad: ["qty"],
      lines: ["{qty} PCS EMBARKATION LADDER. CHECKED."],
      guarantee: LADDER_GUARANTEE,
    },
  },

  // ── ITEMS_TABLE ──
  PFE: {
    kind: "ITEMS_TABLE",
    columns: PFE_COLS,
    certTitle: "CERTIFICATE OF FIRE EXTINGUISHERS",
  },
  CYLS: {
    kind: "ITEMS_TABLE",
    columns: CYLS_COLS,
    certTitle: "BREATHING AIR APPARATUS - DETAILS (SERVICE CHART E)",
    codesTable: {
      title: "DESCRIPTION OF WORKING CODES:",
      rows: [
        ["1", "Contents checked by level", "6", "Valve renewal"],
        ["2", "Contents checked by weighting", "7", "Valve repair"],
        ["3", "Contents checked by pressure", "8", "External maintenance"],
        ["4", "Recharging", "9", "New cylinder"],
        ["5", "Hydrostatic pressure test", "10", "Rejected"],
      ],
    },
    outro:
      "COMMENTS: PERFORMED AND/OR RECOMMENDED ACTION ARE LISTED ON SERVICE CHART -S SUMMARY OF ACTION.",
  },
  CYL: {
    kind: "ITEMS_TABLE",
    columns: CYL_COLS,
    numbered: true,
    certTitle: "CYLINDERS SPECIFICATION-1",
    codesTable: {
      title: "WORKING CODES PERFORMED/RECOMMENDED",
      rows: [
        [
          "1-LEVEL",
          "3-PRESSURE",
          "5-HYDROSTATIC",
          "7-VALVE REPAIR",
          "9-NEW CYLINDER",
        ],
        [
          "2-WEIGHT",
          "4-RECHARGE",
          "6-VALVE RENEWAL",
          "8-CYL.MAINT.",
          "10-REJECTED",
        ],
      ],
    },
    note: "ALL THESE CYLINDERS HAVE BEEN FILLED WITH {agent} OF CARBON DIOXIDE.",
    footerExtra: ":II-2/14.2.1.2 (I:\\CIRC\\MSC\\01\\1318.DOC)",
  },
  "CYL EEBD SET": {
    kind: "ITEMS_TABLE",
    columns: CYLS_COLS,
    certTitle: "BREATHING AIR APPARATUS - DETAILS (SERVICE CHART E)",
  },
  "IMMERSION SUIT": {
    kind: "ITEMS_TABLE",
    columns: SUIT_COLS,
    certTitle: "CERTIFICATE OF IMMERSION SUITS",
    tableTitle: "IMMERSION SUIT",
    intro:
      "This is to certify that the under specified {count} IMMERSION SUITS - have been inspected by its inspecting device (BWFY-3), at level of pressure: 0.1 MPA, thus all are being in good and satisfactory condition. Quantity available for use complies with SOLAS requirements.",
    validity: 24,
  },

  LIFEBUOY: {
    kind: "ITEMS_TABLE",
    columns: LIFEBUOY_COLS,
    certTitle: "CERTIFICATE OF LIFE BUOY",
    intro:
      "THIS IS TO CERTIFY THAT LIFEBUOYS APPLIANCE HAVE BEEN DULY SURVEYED AND TESTED IN ACCORDANCE WITH THE RULES OF SOLAS - 74 /83 AND HAVE BEEN FOUND FIT USE.",
    statement: {
      pad: ["qty"],
      lines: ["{qty}. PCS.LIFEBUOY {weight} KG.CHECKED"],
    },
  },

  "F.HOSE": {
    kind: "ITEMS_TABLE",
    columns: HOSE_COLS,
    certTitle: "CERTIFICATE OF FIRE HOSE",
    statement: {
      pad: ["qty", "nozzles"],
      lines: [
        "{qty} Pcs. FIRE HOSE {size}. Checked.",
        "{nozzles} Pcs. FIRE NOZZLE. Checked.",
      ],
      guarantee:
        "We guarantee that above mentioned equipment has been left in good working condition under pressure {pressure} BAR on date:",
    },
  },

  // ── SETS_CHECKLIST ──
  "CYA BA SET": {
    kind: "SETS_CHECKLIST",
    checklistRows: BA_CHECKLIST,
    certTitle: "BREATHING APPARATUS - DETAILS (SERVICE CHART E)",
  },

  EEBD: {
    kind: "SETS_CHECKLIST",
    compact: true,
    checklistRows: EEBD_CHECKLIST,
    certTitle: "CERTIFICATE OF EMERGENCY ESCAPE BREATHING DEVICE",
  },

  // ── GANGWAY ──
  "GANGWAY CH": {
    kind: "GANGWAY",
    certTitle: "CERTIFICATE OF ANNUAL INSPECTION / TEST OF GANGYWAY LADDERS",
  },
};

// ─── Data ───
const numbered = (l: string[]): ChecklistItem[] =>
  l.map((description, i) => ({ no: i + 1, description }));
const sf = (key: string, label: string): SpecField => ({ key, label });

const LSA_COLS: ColumnDef[] = [
  { key: "manufacturer", label: "Manufacturer" },
  { key: "approval", label: "Approval" },
  { key: "size", label: "Size" },
  { key: "qty", label: "Quantity" },
  { key: "condition", label: "Condition" },
];
const LSA_DEF = { approval: "SOLAS 74/83", size: "ADULT", condition: "GOOD" };
const BUOY_COLS: ColumnDef[] = [
  { key: "manufacturer", label: "Manufacturer" },
  { key: "approval", label: "Approval" },
  { key: "weight", label: "Weight" },
  { key: "qty", label: "Quantity" },
  { key: "condition", label: "Condition" },
];
const LADDER_COLS: ColumnDef[] = [
  { key: "qty", label: "Quantity" },
  { key: "length", label: "Length (mtr)" },
  { key: "steps", label: "Size of steps (mm)" },
  { key: "longSteps", label: "Size of long steps (mm)" },
  { key: "interval", label: "Interval of steps (mm)" },
  { key: "material", label: "Material of steps" },
  { key: "string", label: "String - board" },
];
const LADDER_DEF = {
  steps: "520X120X30",
  interval: "300",
  material: "Oak-tree",
  string: "manila rope 65mm",
};
const OUTFIT = [
  ["COSTUME (SUIT) OF THE FIREMAN", "2 PCS"],
  ["THE HELMET OF THE FIREMAN", "2 PCS"],
  ["BOOTS OF THE FIREMAN", "2 PAIR"],
  ["GLOVES OF THE FIREMAN", "2 PAIR"],
  ["AXE OF THE FIREMAN", "2 PCS"],
  ["VHF RADIO", "2 PCS"],
  ["FIREMAN BELT", "2 PCS"],
  ["CARABINE FOR BELT", "2 PCS"],
  ["INSURANCE FIREMAN TOW", "2 PCS"],
].map(([description, qty]) => ({ description, qty }));

const MED_COLS: ColumnDef[] = [
  { key: "gasType", label: "Type of Gas Cyl." },
  { key: "serial", label: "Serial No" },
  { key: "hydro", label: "Last Hydro Date" },
  { key: "wp", label: "WP (BAR)" },
  { key: "capacity", label: "Capacity (LTR)" },
  { key: "testPressure", label: "Test Pressure (BAR)" },
  { key: "performed", label: "Performed" },
];

const OXY_CHECK = [
  "Set visual inspected",
  "Set cleaned",
  "Regulator static pressure tested",
  "Flowmeter setting / flow tested",
  "Therapy outlet flow tested",
  "Demand valve manually tested",
  "Demand valve automatic/CPR tested",
  "Patient pressure relief valve tested",
  "Aspirator suction tested",
  "Set leak tested",
  "Ventilation bags checked",
  "Cylinder inspected according to M1",
  "Cylinder recharged according to M1",
  "Cylinder hydrostatic pressure tested according to C",
].map((description) => ({
  description,
  carried: "X",
  notCarried: "",
  notApplicable: "",
  comment: "",
}));

export const EQUIP_CONFIG_EXTRA: Record<string, EquipConfig> = {
  "PILOT LADDER": {
    kind: "COMBO",
    certTitle: "PILOT LADDER INSPECTION (SERVICE CHART N1)",
    introAfter: true,
    intro: "VISUALLY INSPECTED AND FOUND IN GOOD CONDITION.",
    parts: [
      {
        id: "pilot",
        title: "PILOT LADDER",
        columns: LADDER_COLS,
        defaults: { ...LADDER_DEF, longSteps: "1800X120X30" },
      },
    ],
  },
  "CO2 SYSTEM": {
    kind: "CHECKLIST",
    certTitle: "HIGH PRESSURE CO2 SYSTEM",
    numberedSpecs: true,
    comments: true,
    specs: CO2_SPEC_FIELDS,
    items: CO2_CHECKLIST,
  },
  "FIRE ALARM SYSTEM": {
    kind: "CHECKLIST",
    certTitle: "FIRE ALARM SYSTEM (SERVICE CHART J2)",
    intro:
      "THIS IS TO CERTIFY THAT FIRE ALARM SYSTEM SPECIFIED ABOVE HAS BEEN SERVICED, OPERATIONALLY TESTED AND FOUND IN GOOD CONDITION IN ACCORDANCE WITH IMO MSC.1/CIRC.1318/REV.1, FLAG AND MANUFACTURER GUIDELINES.",
    specs: [
      sf("maker", "Maker"),
      sf("type", "Type"),
      sf("date", "Date"),
      sf("remotePanel", "Remote panel connected"),
      sf("smoke", "Number of smoke detectors"),
      sf("heat", "Number of heat detectors"),
      sf("callPoints", "Number of manual call points"),
    ],
    items: numbered([
      "Main panel & function switches inspected",
      "Indicator lamp inspected",
      "Buzzer, alarm circuit, trouble circuit, local alarm inspected",
      "Zones inspected",
      "Voltage supply (DC/AC)",
      "Earth Fault",
      "Smoke detectors checked",
      "Flame detectors checked",
      "Heat detectors checked",
      "Manual call points checked",
      "Bell checked",
    ]),
  },
  "MEDICAL OXYGEN SET": {
    kind: "CHECKLIST",
    certTitle: "MEDICAL OXYGEN SET (SERVICE CHART M)",
    intro:
      "THIS IS TO CERTIFY THAT MEDICAL OXYGEN SPECIFIED BELOW HAS BEEN SERVICED, OPERATIONALLY TESTED AND FOUND IN GOOD CONDITION IN ACCORDANCE WITH IMO GUIDELINES MSC.1/CIRC.1432, FLAG AND MANUFACTURER'S INSTRUCTION.",
    specs: [sf("total", "Total serviced")],
    items: numbered([
      "Set visual inspected",
      "Set cleaned",
      "Regulator static pressure tested",
      "Flowmeter setting / flow tested",
      "Therapy outlet flow tested",
      "Demand valve manually tested",
      "Demand valve automatic/CPR tested",
      "Patient pressure relief valve tested",
      "Aspirator suction tested",
      "Set leak tested",
      "Ventilation bags checked",
      "Cylinder inspected according to M1",
      "Cylinder recharged according to M1",
      "Cylinder hydrostatic pressure tested according to C",
    ]),
  },
  "MEDICAL OXYGEN": {
    kind: "COMBO",
    certTitle: "MEDICAL OXYGEN (SERVICE CHART M & M1)",
    intro:
      "THIS IS TO CERTIFY THAT MEDICAL OXYGEN SPECIFIED BELOW HAS BEEN SERVICED, OPERATIONALLY TESTED AND FOUND IN GOOD CONDITION IN ACCORDANCE WITH IMO GUIDELINES MSC.1/CIRC.1432, FLAG AND MANUFACTURER'S INSTRUCTION.",
    outro:
      "WORKING CODES: 1 Inspection · 2 Recharged · 3 Hydrostatically tested · 4 Valve renewed · 5 Valve repaired · 6 External maintenance · 7 Internal maintenance · 8 New cylinder · 9 Rejected · * Recommendations",
    parts: [
      {
        id: "set",
        title: "MEDICAL OXYGEN SET — DESCRIPTION OF INSPECTION / TESTS",
        presets: OXY_CHECK,
        columns: [
          { key: "description", label: "Description" },
          { key: "carried", label: "Carried Out" },
          { key: "notCarried", label: "Not Carried Out" },
          { key: "notApplicable", label: "Not Applicable" },
          { key: "comment", label: "Comm." },
        ],
      },
      {
        id: "cyl",
        title: "MEDICAL OXYGEN CYLINDERS",
        columns: MED_COLS,
        defaults: {
          gasType: "MEDICAL OXYGEN",
          wp: "150",
          testPressure: "225",
          performed: "1",
        },
      },
    ],
  },
  "FOAM APPLICATOR": {
    kind: "SPECS",
    certTitle: "PORTABLE FOAM APPLICATOR (SERVICE CHART U)",
    intro:
      "THE ABOVE MENTIONED ITEMS HAVE BEEN TESTED AND FOUND IN GOOD CONDITION ACCORDING TO FLAG AND MANUFACTURER'S INSTRUCTION.",
    specs: [
      sf("manufacturer", "Manufacturer"),
      sf("typeSerial", "Type / Serial No"),
      sf("capacity", "Foam capacity"),
      sf("foamType", "Foam type"),
      sf("qty", "Quantity of applicator"),
    ],
  },
  "MEDICAL OXYGEN CYL": {
    kind: "COMBO",
    certTitle: "MEDICAL OXYGEN CYLINDER (SERVICE CHART M1)",
    intro:
      "WORKING CODES: 1 Inspection · 2 Recharged · 3 Hydrostatically tested · 4 Valve renewed · 5 Valve repaired · 6 External maintenance · 7 Internal maintenance · 8 New cylinder · 9 Rejected · * Recommendations",
    parts: [
      {
        id: "cyl",
        title: "MEDICAL OXYGEN CYLINDERS",
        columns: MED_COLS,
        defaults: {
          gasType: "MEDICAL OXYGEN",
          wp: "150",
          testPressure: "225",
          performed: "1",
        },
      },
    ],
  },
  LSA: {
    kind: "COMBO",
    certTitle: "PERSONAL LIFE SAVING APPLIANCES (L.S.A)",
    intro:
      "This is to certify that the under specified PERSONAL LIFE SAVING APPLIANCES - on board of the above ship - have been inspected visually and found in a satisfactory condition. Quantity available for use complies with SOLAS requirements.",
    parts: [
      {
        id: "is",
        title: "IMMERSION SUIT",
        columns: LSA_COLS,
        defaults: LSA_DEF,
      },
      { id: "lj", title: "LIFE JACKET", columns: LSA_COLS, defaults: LSA_DEF },
      {
        id: "lb",
        title: "LIFE BUOY",
        columns: BUOY_COLS,
        defaults: { approval: "SOLAS 74/83", condition: "GOOD" },
      },
    ],
  },
  "FIREMAN SUIT": {
    kind: "COMBO",
    certTitle: "FIREMAN SUIT (SERVICE CHART N)",
    introAfter: true,
    intro:
      "THE ABOVE MENTIONED ITEMS HAVE BEEN TESTED AND FOUND IN GOOD CONDITION ACCORDING FLAG AND MANUFACTURE'S GUIDELINES.",
    parts: [
      {
        id: "suits",
        title: "FIREMAN SUIT",
        defaults: { type: "FIREMAN SUIT", mnfDate: "N/A", condition: "GOOD" },
        columns: [
          { key: "maker", label: "Maker" },
          { key: "type", label: "Type" },
          { key: "serial", label: "Serial Number" },
          { key: "mnfDate", label: "Mnf. Date" },
          { key: "condition", label: "Condition" },
        ],
      },
      {
        id: "outfit",
        title: "FIREMAN OUTFIT",
        presets: OUTFIT,
        columns: [
          { key: "description", label: "Description" },
          { key: "qty", label: "Quantity" },
        ],
      },
    ],
  },
  "PILOT & EMB LADDER": {
    kind: "COMBO",
    certTitle: "LADDER INSPECTION (SERVICE CHART N1)",
    introAfter: true,
    intro: "VISUALLY INSPECTED AND FOUND IN GOOD CONDITION.",
    parts: [
      {
        id: "pilot",
        title: "PILOT LADDER",
        columns: LADDER_COLS,
        defaults: { ...LADDER_DEF, longSteps: "1800X120X30" },
      },
      {
        id: "emb",
        title: "EMBARKATION LADDER",
        columns: LADDER_COLS,
        defaults: { ...LADDER_DEF, longSteps: "-" },
      },
    ],
  },
  "LIFE JACKET": {
    kind: "ITEMS_TABLE",
    columns: QTY_COLS,
    certTitle: "CERTIFICATE OF LIFE JACKETS",
    intro:
      "THE FOLLOWING LIFE JACKETS ( {qty} PCS ) HAS BEEN VISUALLY INSPECTED & TESTED AND BEEN FOUND IN GOOD CONDITION COMPLYING WITH THE REQUIREMENTS ( WHISTLE, REFLECTIVE TAPES ). SOLAS APPROVED.",
    statement: { pad: ["qty"], lines: [] },
  },
};

export const EQUIP_CONFIG: Record<string, EquipConfig> = {
  ...EQUIP_CONFIG_BASE,
  ...EQUIP_CONFIG_EXTRA,
};
