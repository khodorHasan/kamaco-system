"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { downloadCertificatePdf } from "@/lib/download-pdf";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  createCertificate,
  updateCertificate,
} from "@/app/actions/certificates";
import { certFileName } from "@/lib/cert-filename";
import { CertificateDocument } from "./certificate-document";
import { ocrPdf } from "@/lib/ocr-pdf";
import { importCertificate } from "@/lib/importers";
import { takePendingImport } from "@/lib/pending-import";
import { EQUIPMENT_TYPES } from "@/lib/constants";
import { EQUIP_CONFIG, GANGWAY_ITEMS } from "@/lib/certificate-config";
import {
  createDraft,
  createEmptyDynamic,
  addTableRow,
  addSet,
  toCertificateInput,
  type CertificateDraft,
  type DraftTextField,
  type ItemsTableDraft,
  type ChecklistDraft,
  type SetsChecklistDraft,
  type GangwayDraft,
  ComboDraft,
  addPartRow,
  draftFromCertificate,
} from "@/lib/certificate-form";
import type { Certificate, CertificateDocumentData } from "@/lib/types";
import { fetchHeaderSettings } from "@/app/actions/settings";
import type { HeaderInfo } from "@/lib/header-info";

interface Props {
  issuedBy: string;
  existingCertCount: number;
  onClose: () => void;
  onSaved: () => void;
  initial?: Certificate;
}

// ─── Shared field wrapper ─────────────────────────────────────────────────────

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

// ─── Step 1 field configs ─────────────────────────────────────────────────────

const CERT_INFO_FIELDS: {
  key: DraftTextField;
  label: string;
  placeholder: string;
  type?: string;
  min?: number;
  max?: number;
}[] = [
  {
    key: "day",
    label: "Day",
    placeholder: "13",
    type: "number",
    min: 1,
    max: 31,
  },
  {
    key: "month",
    label: "Month",
    placeholder: "11",
    type: "number",
    min: 1,
    max: 12,
  },
  {
    key: "year",
    label: "Year",
    placeholder: "2025",
    type: "number",
    min: 2000,
  },
  { key: "certNo", label: "Certificate No", placeholder: "2971/2025" },
  { key: "orderRef", label: "Order Ref", placeholder: "OR.162/26" },
  { key: "place", label: "Place of Service", placeholder: "BEIRUT-LEBANON" },
];

const VESSEL_FIELDS: {
  key: DraftTextField;
  label: string;
  placeholder: string;
}[] = [
  { key: "ship", label: "Ship's Name", placeholder: "SEA ROSE 1" },
  { key: "flag", label: "Flag", placeholder: "ST KITTS & NEVIS" },
  { key: "callSign", label: "Call Sign", placeholder: "V4RA6" },
  { key: "imo", label: "IMO No", placeholder: "7711866" },
];

// ─── Dynamic section components ───────────────────────────────────────────────
function cloneLast<T extends { key: string }>(before: T[], after: T[]): T[] {
  if (before.length === 0 || after.length <= before.length) return after;
  const prev = before[before.length - 1];
  const added = after[after.length - 1];
  return [...after.slice(0, -1), { ...prev, key: added.key }];
}

function ItemsTableSection({
  draft,
  equip,
  onChange,
}: {
  draft: ItemsTableDraft;
  equip: string;
  onChange: (d: ItemsTableDraft) => void;
}) {
  const config = EQUIP_CONFIG[equip];
  if (config?.kind !== "ITEMS_TABLE") return null;
  const cols = config.columns;

  const setCell = (rowIdx: number, key: string, value: string) =>
    onChange({
      ...draft,
      rows: draft.rows.map((r, i) =>
        i === rowIdx ? { ...r, [key]: value } : r,
      ),
    });

  const removeRow = (idx: number) =>
    onChange({ ...draft, rows: draft.rows.filter((_, i) => i !== idx) });

  return (
    <div className="table-scroll">
      <table className="ext-table">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            <th aria-label="Remove" />
          </tr>
        </thead>
        <tbody>
          {draft.rows.map((row, ri) => (
            <tr key={row.key}>
              {cols.map((c) => (
                <td key={c.key}>
                  <input
                    aria-label={c.label}
                    type={c.inputType ?? "text"}
                    // placeholder={c.placeholder}
                    value={String(row[c.key] ?? "")}
                    onChange={(e) => setCell(ri, c.key, e.target.value)}
                  />
                </td>
              ))}
              <td>
                <button
                  type="button"
                  className="row-remove"
                  onClick={() => removeRow(ri)}
                  aria-label="Remove row"
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        className="add-row"
        onClick={() => {
          const next = addTableRow(draft, equip);
          onChange({ ...next, rows: cloneLast(draft.rows, next.rows) });
        }}
      >
        + Add Row
      </button>
    </div>
  );
}

function SetsChecklistSection({
  draft,
  equip,
  onChange,
}: {
  draft: SetsChecklistDraft;
  equip: string;
  onChange: (d: SetsChecklistDraft) => void;
}) {
  const config = EQUIP_CONFIG[equip];
  if (config?.kind !== "SETS_CHECKLIST") return null;
  const checklistRows = config.checklistRows;

  const setSetField = (si: number, key: string, value: string) =>
    onChange({
      ...draft,
      sets: draft.sets.map((s, i) => (i === si ? { ...s, [key]: value } : s)),
    });

  const toggleCheck = (setNo: number, item: string) => {
    const prev = draft.checklist[setNo]?.[item] ?? false;
    onChange({
      ...draft,
      checklist: {
        ...draft.checklist,
        [setNo]: { ...draft.checklist[setNo], [item]: !prev },
      },
    });
  };

  const ALL_COLS = ["setNo", "make", "type", "serial", "capacity"] as const;
  const SET_COLS: readonly (typeof ALL_COLS)[number][] = config.compact
    ? ["setNo"]
    : ALL_COLS;

  const SET_LABELS: Record<string, string> = {
    setNo: "Set No",
    make: "Make",
    type: "Type",
    serial: "Serial No",
    capacity: "Air Capacity LTR",
  };

  return (
    <div className="sets-section">
      {/* Sets table */}
      <div className="table-scroll">
        <table className="ext-table">
          <thead>
            <tr>
              {SET_COLS.map((k) => (
                <th key={k}>{SET_LABELS[k]}</th>
              ))}
              <th aria-label="Remove" />
            </tr>
          </thead>
          <tbody>
            {draft.sets.map((set, si) => (
              <tr key={set.key}>
                {SET_COLS.map((k) => (
                  <td key={k}>
                    <input
                      aria-label={SET_LABELS[k]}
                      value={String(set[k] ?? "")}
                      onChange={(e) => setSetField(si, k, e.target.value)}
                    />
                  </td>
                ))}
                <td>
                  <button
                    type="button"
                    className="row-remove"
                    onClick={() =>
                      onChange({
                        ...draft,
                        sets: draft.sets.filter((_, i) => i !== si),
                      })
                    }
                    aria-label="Remove set"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          className="add-row"
          onClick={() => {
            const next = addSet(draft);
            if (
              draft.sets.length === 0 ||
              next.sets.length <= draft.sets.length
            ) {
              onChange(next);
              return;
            }
            const prev = draft.sets[draft.sets.length - 1];
            const added = next.sets[next.sets.length - 1];
            const prevChecks = draft.checklist[draft.sets.length];
            onChange({
              ...next,
              sets: [
                ...next.sets.slice(0, -1),
                { ...prev, key: added.key, setNo: added.setNo },
              ],
              checklist: prevChecks
                ? { ...next.checklist, [next.sets.length]: { ...prevChecks } }
                : next.checklist,
            });
          }}
        >
          + Add Set
        </button>
      </div>

      {/* Checklist matrix */}
      <div className="table-scroll" style={{ marginTop: "1rem" }}>
        <table className="ext-table">
          <thead>
            <tr>
              <th>Inspection Item</th>
              {draft.sets.map((s, si) => (
                <th key={si}>Set {s.setNo || si + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {checklistRows.map((item) => (
              <tr key={item}>
                <td>{item}</td>
                {draft.sets.map((s, si) => {
                  const setNo = si + 1;
                  const checked = draft.checklist[setNo]?.[item] ?? true;
                  return (
                    <td key={si} style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCheck(setNo, item)}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SpecsFields({
  fields,
  specs,
  onChange,
}: {
  fields: { key: string; label: string }[];
  specs: Record<string, string>;
  onChange: (s: Record<string, string>) => void;
}) {
  return (
    <div className="form-grid">
      {fields.map((f) => (
        <Field key={f.key} id={`spec-${f.key}`} label={f.label}>
          <input
            id={`spec-${f.key}`}
            value={specs[f.key] ?? ""}
            onChange={(e) => onChange({ ...specs, [f.key]: e.target.value })}
          />
        </Field>
      ))}
    </div>
  );
}

function ChecklistSection({
  draft,
  equip,
  onChange,
}: {
  draft: ChecklistDraft;
  equip: string;
  onChange: (d: ChecklistDraft) => void;
}) {
  const config = EQUIP_CONFIG[equip];
  if (config?.kind !== "CHECKLIST") return null;
  return (
    <div>
      <SpecsFields
        fields={config.specs}
        specs={draft.specs}
        onChange={(specs) => onChange({ ...draft, specs })}
      />
      <div className="table-scroll" style={{ marginTop: "1rem" }}>
        <table className="ext-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Description</th>
              <th>Carried Out</th>
              <th>Not Carried</th>
              <th>N/A</th>
              {config.comments && <th>Comment</th>}
            </tr>
          </thead>
          <tbody>
            {config.items.map((item) => {
              const val = draft.checklist[item.no] ?? "carried";
              return (
                <tr key={item.no}>
                  <td>{item.no}</td>
                  <td>{item.description}</td>
                  {(["carried", "not_carried", "not_applicable"] as const).map(
                    (opt) => (
                      <td key={opt} style={{ textAlign: "center" }}>
                        <input
                          type="radio"
                          name={`chk-${item.no}`}
                          checked={val === opt}
                          onChange={() =>
                            onChange({
                              ...draft,
                              checklist: { ...draft.checklist, [item.no]: opt },
                            })
                          }
                        />
                      </td>
                    ),
                  )}
                  {config.comments && (
                    <td>
                      <input
                        aria-label={`Comment ${item.no}`}
                        value={draft.specs[`comment_${item.no}`] ?? ""}
                        onChange={(e) =>
                          onChange({
                            ...draft,
                            specs: {
                              ...draft.specs,
                              [`comment_${item.no}`]: e.target.value,
                            },
                          })
                        }
                      />
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ComboSection({
  draft,
  equip,
  onChange,
}: {
  draft: ComboDraft;
  equip: string;
  onChange: (d: ComboDraft) => void;
}) {
  const config = EQUIP_CONFIG[equip];
  if (config?.kind !== "COMBO") return null;
  const setRows = (id: string, rows: ComboDraft["parts"][string]) =>
    onChange({ ...draft, parts: { ...draft.parts, [id]: rows } });
  return (
    <>
      {config.parts.map((p) => {
        const rows = draft.parts[p.id] ?? [];
        return (
          <div key={p.id} className="form-section">
            <h3>{p.title}</h3>
            <div className="table-scroll">
              <table className="ext-table">
                <thead>
                  <tr>
                    {p.columns.map((c) => (
                      <th key={c.key}>{c.label}</th>
                    ))}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, ri) => (
                    <tr key={r.key}>
                      {p.columns.map((c) => (
                        <td key={c.key}>
                          <input
                            aria-label={c.label}
                            value={r[c.key] ?? ""}
                            onChange={(e) =>
                              setRows(
                                p.id,
                                rows.map((x, i) =>
                                  i === ri
                                    ? { ...x, [c.key]: e.target.value }
                                    : x,
                                ),
                              )
                            }
                          />
                        </td>
                      ))}
                      <td>
                        <button
                          type="button"
                          className="row-remove"
                          aria-label="Remove row"
                          onClick={() =>
                            setRows(
                              p.id,
                              rows.filter((_, i) => i !== ri),
                            )
                          }
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                type="button"
                className="add-row"
                onClick={() => {
                  const next = addPartRow(draft, equip, p.id);
                  onChange({
                    ...next,
                    parts: {
                      ...next.parts,
                      [p.id]: cloneLast(rows, next.parts[p.id] ?? []),
                    },
                  });
                }}
              >
                + Add Row
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}

function GangwaySection({
  draft,
  onChange,
}: {
  draft: GangwayDraft;
  onChange: (d: GangwayDraft) => void;
}) {
  const setCell = (
    label: string,
    field: "condition" | "replacedParts" | "remarks",
    value: string,
  ) =>
    onChange({
      ...draft,
      rows: {
        ...draft.rows,
        [label]: { ...draft.rows[label], [field]: value },
      },
    });

  let lastSection = "";

  return (
    <div className="table-scroll">
      <table className="ext-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Condition</th>
            <th>Replaced Parts</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody>
          {GANGWAY_ITEMS.map((item, i) => {
            const isNewSection = item.section && item.section !== lastSection;
            if (item.section) lastSection = item.section;
            return (
              <Fragment key={item.label}>
                {isNewSection && (
                  <tr className="gangway-section-header">
                    <td colSpan={4}>
                      <strong>{item.section}</strong>
                    </td>
                  </tr>
                )}
                <tr>
                  <td>{item.label}</td>
                  {(["condition", "replacedParts", "remarks"] as const).map(
                    (f) => (
                      <td key={f}>
                        <input
                          aria-label={f}
                          value={draft.rows[item.label]?.[f] ?? ""}
                          onChange={(e) =>
                            setCell(item.label, f, e.target.value)
                          }
                        />
                      </td>
                    ),
                  )}
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main modal ───────────────────────────────────────────────────────────────

export function NewCertificateModal({
  issuedBy,
  existingCertCount,
  onClose,
  onSaved,
  initial,
}: Props) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [certId] = useState(() => initial?.id ?? crypto.randomUUID());
  const [draft, setDraft] = useState<CertificateDraft>(() =>
    initial
      ? draftFromCertificate(initial)
      : createDraft(new Date(), existingCertCount),
  );
  const [preview, setPreview] = useState<CertificateDocumentData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [headerInfo, setHeaderInfo] = useState<HeaderInfo | null>(null);

  useEffect(() => {
    if (initial) return; // editing keeps the certificate's own header
    fetchHeaderSettings()
      .then(setHeaderInfo)
      .catch(() => {});
  }, [initial]);

  const previewRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const lastSavedSig = useRef<string | null>(null);
  const existsInDb = useRef(false);
  /** Saves the current preview unless it is already saved. Returns false if saving failed. */
  async function persist(): Promise<boolean> {
    if (!preview) return false;
    const sig = JSON.stringify(preview);
    if (lastSavedSig.current === sig) return true;

    setSaving(true);
    setError(null);
    const result =
      initial || existsInDb.current
        ? await updateCertificate(preview)
        : await createCertificate(preview);
    setSaving(false);

    if (!result.ok) {
      setError(result.error);
      return false;
    }
    existsInDb.current = true;
    lastSavedSig.current = sig;
    router.refresh();
    return true;
  }

  async function handleDownload() {
    const el = previewRef.current?.querySelector<HTMLElement>(".cdoc");
    if (!el || !preview) return;
    if (!(await persist())) return;
    setDownloading(true);
    try {
      const name = certFileName(
        preview.equip,
        preview.day,
        preview.month,
        preview.year,
      );
      await downloadCertificatePdf(el, `${name}.pdf`);
    } catch {
      setError("Could not generate the PDF.");
    } finally {
      setDownloading(false);
    }
  }

  async function handlePrint() {
    if (!(await persist())) return;
    window.print();
  }

  async function handleSave() {
    if (await persist()) onSaved();
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  const setField = (key: DraftTextField, value: string) =>
    setDraft((d) => {
      const updated = { ...d, [key]: value };
      // لما يتغير الـ equip، reset الـ dynamic
      if (key === "equip") {
        updated.dynamic = createEmptyDynamic(value);
      }
      return updated;
    });

  function handleStep1Next() {
    if (!draft.ship.trim()) {
      setError("Ship's name is required.");
      return;
    }
    if (!draft.equip) {
      setError("Please select an equipment type.");
      return;
    }
    if (!draft.dynamic) {
      setError("Equipment type not recognized.");
      return;
    }
    setError(null);
    setStep(2);
  }

  function handlePreview() {
    const input = toCertificateInput(draft);
    if (!input) {
      setError("Please complete all required fields.");
      return;
    }
    setError(null);
    setPreview({
      id: certId,
      issuedBy: initial?.issuedBy ?? issuedBy,
      header: initial ? (initial.header ?? null) : headerInfo,
      ...input,
    });
  }

  const config = draft.equip ? EQUIP_CONFIG[draft.equip] : null;

  const [importing, setImporting] = useState(false);
  const [importNote, setImportNote] = useState<string | null>(null);

  async function handleImport(file: File) {
    setImporting(true);
    setError(null);
    try {
      const result = importCertificate(await ocrPdf(file), draft);
      if (!result) {
        setError("This certificate type is not supported for upload yet.");
        return;
      }
      setDraft(result.draft);
      setImportNote(result.note);
    } catch {
      setError("Could not read the PDF.");
    } finally {
      setImporting(false);
    }
  }

  useEffect(() => {
    const file = takePendingImport();
    if (file) void handleImport(file);
    // مرة وحدة عند فتح المودال
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div
        className="modal-overlay"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !saving) onClose();
        }}
      >
        <div
          className="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
        >
          <div className="modal-head">
            <h2 id="cert-modal-title">
              {initial ? "Edit Certificate" : "New Certificate"}
            </h2>
            {/* Step indicator */}
            {!preview && (
              <div className="step-indicator">
                <span className={step === 1 ? "step active" : "step done"}>
                  1 · Info & Vessel
                </span>
                <span className="step-sep">›</span>
                <span className={step === 2 ? "step active" : "step"}>
                  2 · Equipment Details
                </span>
              </div>
            )}
            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <div className="modal-body">
            {importing && (
              <div className="import-loader" role="status">
                <div className="import-loader-box">
                  <span className="import-spinner" aria-hidden="true" />
                  <strong>Reading certificate…</strong>
                  <span>This may take a few seconds. Please wait.</span>
                </div>
              </div>
            )}
            {importNote && !preview && <p role="status">{importNote}</p>}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            {/* ── Preview ── */}
            {preview ? (
              <div className="cert-preview" ref={previewRef}>
                <CertificateDocument data={preview} />
              </div>
            ) : step === 1 ? (
              /* ── Step 1 ── */
              <>
                <div className="form-section">
                  <h3>Certificate Info</h3>
                  <div className="form-grid cols3">
                    {CERT_INFO_FIELDS.map((f) => (
                      <Field key={f.key} id={`cert-${f.key}`} label={f.label}>
                        <input
                          id={`cert-${f.key}`}
                          type={f.type ?? "text"}
                          min={f.min}
                          max={f.max}
                          // placeholder={f.placeholder}
                          value={draft[f.key]}
                          onChange={(e) => setField(f.key, e.target.value)}
                        />
                      </Field>
                    ))}
                  </div>
                </div>

                <div className="form-section">
                  <h3>Vessel Information</h3>
                  <div className="form-grid">
                    {VESSEL_FIELDS.map((f) => (
                      <Field key={f.key} id={`cert-${f.key}`} label={f.label}>
                        <input
                          id={`cert-${f.key}`}
                          type="text"
                          // placeholder={f.placeholder}
                          value={draft[f.key]}
                          onChange={(e) => setField(f.key, e.target.value)}
                        />
                      </Field>
                    ))}
                  </div>
                </div>

                <div className="form-section">
                  <h3>Equipment Type</h3>
                  <Field id="cert-equip" label="Equipment Category">
                    <select
                      id="cert-equip"
                      disabled={!!initial}
                      value={draft.equip}
                      onChange={(e) => setField("equip", e.target.value)}
                    >
                      <option value="">Select type…</option>
                      {EQUIPMENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </>
            ) : (
              /* ── Step 2 ── */
              <div className="form-section">
                <h3>{config?.certTitle ?? "Equipment Details"}</h3>
                <label className="stamp-toggle">
                  <input
                    type="checkbox"
                    checked={draft.showStamp}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, showStamp: e.target.checked }))
                    }
                  />
                  Include company stamp &amp; signature
                </label>
                {draft.dynamic?.kind === "QTY_ONLY" && (
                  <Field id="dyn-qty" label="Quantity">
                    <input
                      id="dyn-qty"
                      type="number"
                      min={1}
                      placeholder="2"
                      value={draft.dynamic.qty}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          dynamic: { kind: "QTY_ONLY", qty: e.target.value },
                        }))
                      }
                    />
                  </Field>
                )}

                {draft.dynamic?.kind === "ITEMS_TABLE" && (
                  <ItemsTableSection
                    draft={draft.dynamic}
                    equip={draft.equip}
                    onChange={(d) =>
                      setDraft((prev) => ({ ...prev, dynamic: d }))
                    }
                  />
                )}

                {draft.dynamic?.kind === "SETS_CHECKLIST" && (
                  <SetsChecklistSection
                    draft={draft.dynamic}
                    equip={draft.equip}
                    onChange={(d) =>
                      setDraft((prev) => ({ ...prev, dynamic: d }))
                    }
                  />
                )}

                {draft.dynamic?.kind === "CHECKLIST" && (
                  <ChecklistSection
                    draft={draft.dynamic}
                    equip={draft.equip}
                    onChange={(d) => setDraft((p) => ({ ...p, dynamic: d }))}
                  />
                )}
                {draft.dynamic?.kind === "SPECS" &&
                  config?.kind === "SPECS" && (
                    <SpecsFields
                      fields={config.specs}
                      specs={draft.dynamic.specs}
                      onChange={(specs) =>
                        setDraft((p) => ({
                          ...p,
                          dynamic: { kind: "SPECS", specs },
                        }))
                      }
                    />
                  )}
                {draft.dynamic?.kind === "COMBO" && (
                  <ComboSection
                    draft={draft.dynamic}
                    equip={draft.equip}
                    onChange={(d) => setDraft((p) => ({ ...p, dynamic: d }))}
                  />
                )}

                {draft.dynamic?.kind === "GANGWAY" && (
                  <GangwaySection
                    draft={draft.dynamic}
                    onChange={(d) =>
                      setDraft((prev) => ({ ...prev, dynamic: d }))
                    }
                  />
                )}
              </div>
            )}
          </div>

          {/* ── Footer ── */}
          <div className="modal-footer">
            {preview ? (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPreview(null)}
                  disabled={saving}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDownload}
                  disabled={saving || downloading}
                >
                  {downloading ? "Preparing…" : "⬇ PDF"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handlePrint}
                  disabled={saving || downloading}
                >
                  🖨 Print
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "💾 Save"}
                </button>
              </>
            ) : step === 1 ? (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleStep1Next}
                  disabled={!draft.equip || importing}
                >
                  Next → Equipment Details
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setStep(1);
                    setError(null);
                  }}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handlePreview}
                  disabled={importing}
                >
                  Preview Certificate →
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {preview &&
        createPortal(
          <div className="print-portal">
            <CertificateDocument data={preview} />
          </div>,
          document.body,
        )}
    </>
  );
}
