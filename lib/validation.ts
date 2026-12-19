import { z } from "zod";

const text = (max: number) =>
  z.string().trim().max(max, `Must be ${max} characters or fewer`);

// ─── Dynamic payload schemas ──────────────────────────────────────────────────

const genericRowSchema = z.record(
  z.string(),
  z.union([z.string(), z.number()]),
);

const qtyOnlySchema = z.object({
  kind: z.literal("QTY_ONLY"),
  qty: z.number().int().min(1).max(9999),
});

const itemsTableSchema = z.object({
  kind: z.literal("ITEMS_TABLE"),
  rows: z.array(genericRowSchema).min(1, "Add at least one row").max(100),
});

const setsChecklistSchema = z.object({
  kind: z.literal("SETS_CHECKLIST"),
  sets: z.array(genericRowSchema).min(1, "Add at least one set").max(50),
  checklist: z.record(z.string(), z.record(z.string(), z.boolean())),
});

const checklistSchema = z.object({
  kind: z.literal("CHECKLIST"),
  specs: z.record(z.string(), text(120)),
  checklist: z.record(
    z.string(),
    z.enum(["carried", "not_carried", "not_applicable"]),
  ),
});
const specsSchema = z.object({
  kind: z.literal("SPECS"),
  specs: z.record(z.string(), text(120)),
});
const comboSchema = z.object({
  kind: z.literal("COMBO"),
  parts: z.record(z.string(), z.array(genericRowSchema).max(100)),
});
const gangwaySchema = z.object({
  kind: z.literal("GANGWAY"),
  rows: z.record(
    z.string(),
    z.object({
      condition: text(40),
      replacedParts: text(40),
      remarks: text(120),
    }),
  ),
});
const dynamicPayloadSchema = z.discriminatedUnion("kind", [
  qtyOnlySchema,
  itemsTableSchema,
  setsChecklistSchema,
  checklistSchema,
  specsSchema,
  comboSchema,
  gangwaySchema,
]);

// ─── Main schema ──────────────────────────────────────────────────────────────

export const certificateInputSchema = z.object({
  id: z.string().uuid(),
  day: z.number().int().min(1, "Day must be between 1 and 31").max(31),
  month: z.number().int().min(1, "Month must be between 1 and 12").max(12),
  year: z.number().int().min(2000, "Year looks invalid").max(2100),
  certNo: text(40).min(1, "Certificate number is required"),
  orderRef: text(40),
  place: text(80),
  ship: text(120).min(1, "Ship's name is required"),
  flag: text(80),
  callSign: text(30),
  imo: text(30),
  equip: text(60).min(1, "Equipment type is required"),
  dynamic: dynamicPayloadSchema,
  showStamp: z.boolean().default(true),
});
