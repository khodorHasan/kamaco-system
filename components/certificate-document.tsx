import type { CertificateDocumentData } from "@/lib/types";
import { EQUIP_CONFIG, GANGWAY_ITEMS } from "@/lib/certificate-config";
import { CertQr } from "./cert-qr";
import { DEFAULT_HEADER } from "@/lib/header-info";
import { Fragment } from "react";
// ─── Small helpers ────────────────────────────────────────────────────────────

/** Fills {key} placeholders. With skipEmpty, returns null if any used value is empty. */
function fillTemplate(
  template: string,
  vars: Record<string, unknown>,
  pad: string[] = [],
  skipEmpty = false,
): string | null {
  let empty = false;
  const out = template.replace(/\{(\w+)\}/g, (_m, key: string) => {
    let v = String(vars[key] ?? "").trim();
    if (!v) empty = true;
    if (pad.includes(key) && /^\d$/.test(v)) v = `0${v}`;
    return v;
  });
  return skipEmpty && empty ? null : out;
}

const fmtDate = (d: number, m: number, y: number) =>
  `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;

/** Day before the same date `months` later, e.g. 06/09/2025 -> 05/09/2026. */
function nextInspection(
  day: number,
  month: number,
  year: number,
  months: number,
) {
  const d = new Date(Date.UTC(year, month - 1 + months, day - 1));
  return fmtDate(d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear());
}

function GuaranteeBox({
  text,
  data,
  validity = 12,
}: {
  text: string;
  data: CertificateDocumentData;
  validity?: number;
}) {
  return (
    <div className="cdoc-box cdoc-box-center">
      <strong>{text}</strong>
      <div>{fmtDate(data.day, data.month, data.year)}</div>
      <div>Next Inspection Date:</div>
      <div>{nextInspection(data.day, data.month, data.year, validity)}</div>
    </div>
  );
}
// ─── Shared header / footer ───────────────────────────────────────────────────
const Intro = ({ text }: { text?: string }) =>
  text ? <p className="cdoc-notes">{text}</p> : null;

function SpecsTable({
  fields,
  specs,
  numbered = false,
}: {
  fields: { key: string; label: string }[];
  specs: Record<string, string>;
  numbered?: boolean;
}) {
  return (
    <table className="cdoc-data">
      {numbered && (
        <thead>
          <tr>
            <th style={{ width: "8%" }}>No.</th>
            <th>Text</th>
            <th>Value</th>
          </tr>
        </thead>
      )}
      <tbody>
        {fields.map((f, i) => (
          <tr key={f.key}>
            {numbered && <td>{i + 1}</td>}
            <td className="l">{f.label}</td>
            <td className="b">{specs[f.key] ?? ""}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function CertHeader({
  data,
  title,
}: {
  data: CertificateDocumentData;
  title: string;
}) {
  return (
    <>
      <header className="cdoc-header">
        <div className="cdoc-side">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.webp"
            alt="Kamaco"
            className="cdoc-logo-left"
            loading="eager"
            decoding="sync"
          />
          <CertQr id={data.id} />
        </div>

        {(() => {
          const h = data.header ?? DEFAULT_HEADER;
          const contact = [
            h.mobile && `Mobile: ${h.mobile}`,
            h.fax && `Fax: ${h.fax}`,
            h.email && `Email: ${h.email}`,
          ]
            .filter(Boolean)
            .join("\u00a0\u00a0");
          return (
            <div className="cdoc-brand">
              <div>
                <div className="cdoc-company">{h.company}</div>
                <div className="cdoc-line-lg">{h.tagline}</div>
                <div className="cdoc-line">{h.line1}</div>
                <div className="cdoc-line">{h.line2}</div>
                <div className="cdoc-line">{contact}</div>
              </div>
            </div>
          );
        })()}

        <div className="cdoc-reg">
          {/* eslint-disable @next/next/no-img-element */}
          <img
            src="/prs-logo.png"
            alt="PRS"
            className="cdoc-reg-main"
            loading="eager"
            decoding="sync"
          />
          <div className="cdoc-reg-stack">
            <img
              src="/intlreg-logo.png"
              alt="INTLREG"
              loading="eager"
              decoding="sync"
            />
            <img
              src="/irclass-logo.png"
              alt="Class society"
              loading="eager"
              decoding="sync"
            />
          </div>
          {/* eslint-enable @next/next/no-img-element */}
        </div>
      </header>

      <div className="cdoc-title">{title}</div>

      <table>
        <thead>
          <tr>
            <th>DAY</th>
            <th>MONTH</th>
            <th>YEAR</th>
            <th>SHIP&apos;S NAME</th>
            <th>FLAG</th>
            <th>CALL SIGN</th>
            <th>IMO N°</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="b">{data.day}</td>
            <td className="b">{data.month}</td>
            <td className="b">{data.year}</td>
            <td className="b">{data.ship}</td>
            <td>{data.flag}</td>
            <td>{data.callSign}</td>
            <td>{data.imo}</td>
          </tr>
        </tbody>
      </table>

      <table>
        <thead>
          <tr>
            <th style={{ width: "35%" }}>PLACE OF SERVICE</th>
            <th style={{ width: "30%" }}>ORDER REF</th>
            <th>CERTIFICATE NO</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="l b">{data.place}</td>
            <td>{data.orderRef}</td>
            <td className="b">{data.certNo}</td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

function CertFooter({
  data,
  validity = 12,
  extra = ".",
}: {
  data: CertificateDocumentData;
  validity?: number;
  extra?: string;
}) {
  return (
    <>
      <p className="cdoc-validity">
        THIS CERTIFICATE IS VALID FOR {validity} MONTHS FROM THE LATEST
        INSPECTION DATE IN ACCORDANCE WITH THE SOLAS REGULATIONS{extra}
      </p>
      <div className="cdoc-sign">
        <div>
          KAMACO CO
          <br />
          STAMP &amp; SIGNATURE
          <br />
          {data.showStamp !== false ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/stamp.png"
              alt="Company stamp"
              className="cdoc-stamp"
              crossOrigin="anonymous"
            />
          ) : (
            <>
              <br />
              <br />
            </>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Template renderers ───────────────────────────────────────────────────────

const PRODUCT_TYPES = [
  "D.P — DRY POWDER",
  "W — WATER",
  "CO2 — CARBON DIOXIDE",
  "S.A — SODA ACID",
  "BCF — HALON",
  "F — FOAM",
];
const WORKING_CODES = [
  "1 — INSPECTION",
  "2 — RECHARGING",
  "3 — HYDROSTATIC PRESSURE TEST",
  "4 — REPAIR",
  "5 — REPAINT",
  "6 — NEW EXTINGUISHER",
  "7 — NEW BRACKET",
  "8 — REJECTED",
];

function PFEDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (data.dynamic.kind !== "ITEMS_TABLE" || config?.kind !== "ITEMS_TABLE")
    return null;

  return (
    <article className="cdoc">
      <CertHeader
        data={data}
        title="CERTIFICATE OF PORTABLE FIRE EXTINGUISHERS (SERVICE CHART C)"
      />

      <div className="cdoc-legend">
        <div className="cdoc-legend-col">
          <div className="cdoc-legend-title">(1) PRODUCT TYPE</div>
          {PRODUCT_TYPES.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
        <div className="cdoc-legend-col">
          <div className="cdoc-legend-title">(3) WORKING CODES</div>
          {WORKING_CODES.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
      </div>
      <div className="cdoc-fireclass">
        A — COMBUSTIBLE &nbsp; B — FLAMMABLE LIQUIDS &amp; GASES &nbsp; C/E —
        ELECTRICAL
      </div>

      <table className="cdoc-data">
        <thead>
          <tr>
            {config.columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.dynamic.rows.map((row, i) => (
            <tr key={i}>
              {config.columns.map((c) => (
                <td key={c.key}>{String(row[c.key] ?? "")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="cdoc-notes">
        In Our workshop, Extinguishers Apparatus Dismantled, Parts Examined,
        Powder Sealed, Cartridges Tested, Hoses with Discharge Nozzles Blown
        through, Safety-Valves Checked, Bodies Inspected and Hydrostatically
        Pressure Tested at 30 bar. Also Spare Cylinders Inspected and Renewed,
        Discharge Nozzles Renewed. Extinguishers Completed and Labelled,
        International Ship / Shore Connection found in order.
      </p>
      <CertFooter data={data} />
    </article>
  );
}

function ItemsTableDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (data.dynamic.kind !== "ITEMS_TABLE" || config?.kind !== "ITEMS_TABLE")
    return null;

  const { statement } = config;
  if (statement) {
    const rows = data.dynamic.rows;
    const lines = rows.flatMap((row) =>
      statement.lines
        .map((l) => fillTemplate(l, row, statement.pad, true))
        .filter((l): l is string => l !== null),
    );
    const total = rows.reduce((sum, r) => sum + (Number(r.qty) || 0), 0);
    const intro = config.intro
      ? fillTemplate(
          config.intro,
          { qty: total, count: rows.length },
          statement.pad,
        )
      : null;
    const pressureRow =
      rows.find((r) => String(r.pressure ?? "").trim()) ?? rows[0] ?? {};
    const guarantee = statement.guarantee
      ? fillTemplate(statement.guarantee, pressureRow, statement.pad)
      : null;

    return (
      <article className="cdoc">
        <CertHeader data={data} title={config.certTitle} />
        {intro && <div className="cdoc-qty-statement">{intro}</div>}
        {lines.length > 0 && (
          <div className="cdoc-box cdoc-box-center">
            {lines.map((l, i) => (
              <p key={i}>
                <strong>{l}</strong>
              </p>
            ))}
          </div>
        )}
        {guarantee && (
          <GuaranteeBox
            text={guarantee}
            data={data}
            validity={config.validity}
          />
        )}
        <CertFooter data={data} validity={config.validity} />
      </article>
    );
  }

  const rows = data.dynamic.rows;
  const intro = config.intro
    ? fillTemplate(config.intro, { count: rows.length })
    : null;
  const note = config.note ? fillTemplate(config.note, rows[0] ?? {}) : null;
  const codeCols = Math.max(
    1,
    ...(config.codesTable?.rows.map((r) => r.length) ?? [1]),
  );

  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />
      <Intro text={intro ?? undefined} />

      {config.codesTable && (
        <table className="cdoc-data">
          <thead>
            <tr>
              <th colSpan={codeCols}>{config.codesTable.title}</th>
            </tr>
          </thead>
          <tbody>
            {config.codesTable.rows.map((r, i) => (
              <tr key={i}>
                {r.map((cell, j) => (
                  <td key={j} className="l b">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <table className="cdoc-data">
        <thead>
          {config.tableTitle && (
            <tr>
              <th colSpan={config.columns.length + (config.numbered ? 1 : 0)}>
                {config.tableTitle}
              </th>
            </tr>
          )}
          <tr>
            {config.numbered && <th>NO</th>}
            {config.columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {config.numbered && <td>{i + 1}</td>}
              {config.columns.map((c) => (
                <td key={c.key}>{String(row[c.key] ?? "")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {note && (
        <p className="cdoc-notes" style={{ fontWeight: 600 }}>
          {note}
        </p>
      )}
      {config.outro && <Intro text={config.outro} />}
      <CertFooter
        data={data}
        validity={config.validity}
        extra={config.footerExtra}
      />
    </article>
  );
}

function QtyOnlyDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (data.dynamic.kind !== "QTY_ONLY" || config?.kind !== "QTY_ONLY")
    return null;

  const vars = { qty: data.dynamic.qty };
  const text = config.intro ? fillTemplate(config.intro, vars, ["qty"]) : null;
  const checked = config.checkedLine
    ? fillTemplate(config.checkedLine, vars, ["qty"])
    : null;

  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />
      <div className="cdoc-qty-statement">
        {text ??
          `THE FOLLOWING ${data.equip} (${data.dynamic.qty} ${config.unit}) HAS BEEN VISUALLY INSPECTED & TESTED AND BEEN FOUND IN GOOD CONDITION. APPROVED AS SOLAS.`}
      </div>
      {checked && (
        <div className="cdoc-box cdoc-box-center">
          <strong>{checked}</strong>
        </div>
      )}
      {config.guarantee && (
        <GuaranteeBox
          text={config.guarantee}
          data={data}
          validity={config.validity}
        />
      )}
      <CertFooter data={data} validity={config.validity} />
    </article>
  );
}

function SetsChecklistDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (
    data.dynamic.kind !== "SETS_CHECKLIST" ||
    config?.kind !== "SETS_CHECKLIST"
  )
    return null;
  const { sets, checklist } = data.dynamic;
  if (config.compact) {
    const PER = 7;
    const tableCount = Math.max(2, Math.ceil(sets.length / PER));
    return (
      <article className="cdoc">
        <CertHeader data={data} title={config.certTitle} />
        {Array.from({ length: tableCount }, (_, t) => {
          const slots = Array.from({ length: PER }, (_, c) => t * PER + c);
          return (
            <table key={t} className="cdoc-data" style={{ marginTop: 14 }}>
              <thead>
                <tr>
                  <th rowSpan={2}>DESCRIPTION OF INSPECTION</th>
                  <th colSpan={PER}>DESCRIPTION OF SETS ABOVE</th>
                </tr>
                <tr>
                  {slots.map((i) => (
                    <th key={i}>
                      SET N°{sets[i] ? String(sets[i].setNo ?? i + 1) : i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {config.checklistRows.map((item) => (
                  <tr key={item}>
                    <td
                      className="l"
                      style={{ textTransform: "uppercase", fontWeight: 700 }}
                    >
                      {item}
                    </td>
                    {slots.map((i) => (
                      <td key={i}>
                        {sets[i] && checklist[i + 1]?.[item] !== false
                          ? "X"
                          : ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        })}
        <CertFooter data={data} />
      </article>
    );
  }

  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />

      <table className="cdoc-data">
        <thead>
          <tr>
            <th>SET N°</th>
            <th>MAKE</th>
            <th>TYPE</th>
            <th>SERIAL N°</th>
            <th>AIR CAPACITY LTR</th>
          </tr>
        </thead>
        <tbody>
          {sets.map((s, i) => (
            <tr key={i}>
              <td>{String(s.setNo ?? i + 1)}</td>
              <td>{String(s.make ?? "")}</td>
              <td>{String(s.type ?? "")}</td>
              <td>{String(s.serial ?? "")}</td>
              <td>{String(s.capacity ?? "")}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="cdoc-data" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>DESCRIPTION OF INSPECTION</th>
            {sets.map((s, i) => (
              <th key={i}>SET N°{String(s.setNo ?? i + 1)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {config.checklistRows.map((item) => (
            <tr key={item}>
              <td>{item}</td>
              {sets.map((_, si) => (
                <td key={si} style={{ textAlign: "center" }}>
                  {checklist[si + 1]?.[item] !== false ? "YES" : ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="cdoc-notes">
        COMMENTS: PERFORMED AND/OR RECOMMENDED ACTION ARE LISTED ON SERVICE
        CHART-S SUMMARY OF ACTION.
      </p>
      <CertFooter data={data} />
    </article>
  );
}

function ChecklistDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (data.dynamic.kind !== "CHECKLIST" || config?.kind !== "CHECKLIST")
    return null;
  const { specs, checklist } = data.dynamic;
  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />
      <Intro text={config.intro} />
      <SpecsTable
        fields={config.specs}
        specs={specs}
        numbered={config.numberedSpecs}
      />
      <table className="cdoc-data" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>No</th>
            <th>Description</th>
            <th>Carried Out</th>
            <th>Not Carried Out</th>
            <th>Not Applicable</th>
            {config.comments && <th>Comment</th>}
          </tr>
        </thead>
        <tbody>
          {config.items.map((item) => {
            const v = checklist[item.no] ?? "carried";
            return (
              <tr key={item.no}>
                <td>{item.no}</td>
                <td className="l">{item.description}</td>
                <td>{v === "carried" ? "X" : ""}</td>
                <td>{v === "not_carried" ? "X" : ""}</td>
                <td>{v === "not_applicable" ? "X" : ""}</td>
                {config.comments && (
                  <td className="l">{specs[`comment_${item.no}`] ?? ""}</td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <CertFooter data={data} validity={config.validity} />
    </article>
  );
}
function SpecsDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (data.dynamic.kind !== "SPECS" || config?.kind !== "SPECS") return null;
  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />
      <SpecsTable fields={config.specs} specs={data.dynamic.specs} />
      <Intro text={config.intro} />
      <CertFooter data={data} validity={config.validity} />
    </article>
  );
}

function ComboDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (data.dynamic.kind !== "COMBO" || config?.kind !== "COMBO") return null;
  const { parts } = data.dynamic;
  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />
      {!config.introAfter && <Intro text={config.intro} />}
      {config.parts.map((p) => (
        <table key={p.id} className="cdoc-data">
          <thead>
            <tr>
              <th colSpan={p.columns.length + 1}>{p.title}</th>
            </tr>
            <tr>
              <th>NO</th>
              {p.columns.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(parts[p.id] ?? []).map((row, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                {p.columns.map((c) => (
                  <td key={c.key}>{String(row[c.key] ?? "")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
      {config.introAfter && <Intro text={config.intro} />}
      {config.outro && <Intro text={config.outro} />}
      <CertFooter data={data} validity={config.validity} />
    </article>
  );
}

function GangwayDocument({ data }: { data: CertificateDocumentData }) {
  if (data.dynamic.kind !== "GANGWAY") return null;
  const { rows } = data.dynamic;
  let lastSection = "";

  return (
    <article className="cdoc">
      <CertHeader
        data={data}
        title="CERTIFICATE OF ANNUAL INSPECTION / TEST OF GANGWAY LADDERS"
      />
      <p className="cdoc-notes">
        THIS IS TO CERTIFY, THAT THE UNDER SPECIFIED GANGWAY LADDERS ON BOARD,
        HAS BEEN INSPECTED, AS PER REG 1/7 AND 1/8 IMO MSC.1/CIRC.1331 AND FOUND
        IN SATISFACTORY CONDITION.
      </p>

      <table className="cdoc-data">
        <thead>
          <tr>
            <th>ITEM</th>
            <th>CONDITION</th>
            <th>REPLACED PARTS</th>
            <th>REMARKS</th>
          </tr>
        </thead>
        <tbody>
          {GANGWAY_ITEMS.map((item, i) => {
            const isNewSection = item.section && item.section !== lastSection;
            if (item.section) lastSection = item.section;
            const row = rows[item.label] ?? {
              condition: "",
              replacedParts: "",
              remarks: "",
            };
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
                  <td style={{ textAlign: "center" }}>{row.condition}</td>
                  <td style={{ textAlign: "center" }}>{row.replacedParts}</td>
                  <td>{row.remarks}</td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>

      <CertFooter data={data} validity={12} />
    </article>
  );
}

// ─── Router ───────────────────────────────────────────────────────────────────

export function CertificateDocument({
  data,
}: {
  data: CertificateDocumentData;
}) {
  if (!data?.dynamic) {
    return (
      <div className="p-8 text-center text-sm text-red-600">
        No dynamic certificate data found.
      </div>
    );
  }

  const { kind } = data.dynamic;
  const equip = data.equip;

  switch (kind) {
    case "ITEMS_TABLE":
      return equip === "PFE" ? (
        <PFEDocument data={data} />
      ) : (
        <ItemsTableDocument data={data} />
      );
    case "QTY_ONLY":
      return <QtyOnlyDocument data={data} />;
    case "SETS_CHECKLIST":
      return <SetsChecklistDocument data={data} />;
    case "CHECKLIST":
      return <ChecklistDocument data={data} />;
    case "SPECS":
      return <SpecsDocument data={data} />;
    case "COMBO":
      return <ComboDocument data={data} />;
    case "GANGWAY":
      return <GangwayDocument data={data} />;
    default:
      return null;
  }
}
