import type {
  CertificateDocumentData,
  DynamicPayload,
  CO2Payload,
} from "@/lib/types";
import {
  EQUIP_CONFIG,
  CO2_CHECKLIST,
  CO2_SPEC_FIELDS,
  GANGWAY_ITEMS,
} from "@/lib/certificate-config";
import { CertQr } from "./cert-qr";

// ─── Shared header / footer ───────────────────────────────────────────────────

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
        <CertQr id={data.id} />

        <div className="cdoc-brand">
          <div className="cdoc-brand-mark"></div>
          <div>
            <div className="cdoc-company">KAMACO S.A.R.L</div>
            <div className="cdoc-line-lg">
              AUTHORIZED MARINE FIRE FIGHTING SERVICE STATION
            </div>
            <div className="cdoc-line">
              ABDEH · North Lebanon · Next to Al-Thikah Roasteries · R/C 4708/90
            </div>
            <div className="cdoc-line">
              EL MINA · Corniche El Baher · El Mechti Street · Abdou Center
            </div>
            <div className="cdoc-line">
              Mobile: 00.961.3.204.043 &nbsp;Fax: 00.961.6.200.855 &nbsp;Email:
              Kamaco_marineservice@hotmail.com
            </div>
          </div>
        </div>
        <div className="cdoc-reg">
          <strong>INTLREG</strong> PRS · DBS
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
}: {
  data: CertificateDocumentData;
  validity?: number;
}) {
  return (
    <>
      <p className="cdoc-validity">
        THIS CERTIFICATE IS VALID FOR {validity} MONTHS FROM THE LATEST
        INSPECTION DATE IN ACCORDANCE WITH THE SOLAS REGULATIONS.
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
      {/* <footer className="cdoc-footer">
        Issued by: {data.issuedBy} · Certificate ID: {data.id}
      </footer> */}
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

  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />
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
      <CertFooter data={data} />
    </article>
  );
}

function QtyOnlyDocument({ data }: { data: CertificateDocumentData }) {
  const config = EQUIP_CONFIG[data.equip];
  if (data.dynamic.kind !== "QTY_ONLY" || config?.kind !== "QTY_ONLY")
    return null;

  const validity = data.equip === "SUIT DANG" ? 24 : 12;

  return (
    <article className="cdoc">
      <CertHeader data={data} title={config.certTitle} />
      <div className="cdoc-qty-statement">
        THE FOLLOWING {data.equip.replace(/_/g, " ")} ({data.dynamic.qty}{" "}
        {config.unit}) HAS BEEN VISUALLY INSPECTED &amp; TESTED AND BEEN FOUND
        IN GOOD CONDITION. APPROVED AS SOLAS.
      </div>
      <CertFooter data={data} validity={validity} />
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

function CO2Document({ data }: { data: CertificateDocumentData }) {
  if (data.dynamic.kind !== "CO2") return null;
  const { specs, checklist } = data.dynamic;

  return (
    <article className="cdoc">
      <CertHeader data={data} title="HIGH PRESSURE CO2 SYSTEM" />

      <table className="cdoc-data">
        <tbody>
          {CO2_SPEC_FIELDS.map((f) => (
            <tr key={f.key}>
              <td className="l">{f.label}</td>
              <td className="b">{specs[f.key] ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="cdoc-data" style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>No</th>
            <th>Description</th>
            <th>Carried Out</th>
            <th>Not Carried Out</th>
            <th>Not Applicable</th>
          </tr>
        </thead>
        <tbody>
          {CO2_CHECKLIST.map((item) => {
            const val = checklist[item.no] ?? "carried";
            return (
              <tr key={item.no}>
                <td>{item.no}</td>
                <td className="l">{item.description}</td>
                <td style={{ textAlign: "center" }}>
                  {val === "carried" ? "X" : ""}
                </td>
                <td style={{ textAlign: "center" }}>
                  {val === "not_carried" ? "X" : ""}
                </td>
                <td style={{ textAlign: "center" }}>
                  {val === "not_applicable" ? "X" : ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <CertFooter data={data} />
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
              <>
                {isNewSection && (
                  <tr key={`s-${i}`} className="gangway-section-header">
                    <td colSpan={4}>
                      <strong>{item.section}</strong>
                    </td>
                  </tr>
                )}
                <tr key={item.label}>
                  <td>{item.label}</td>
                  <td style={{ textAlign: "center" }}>{row.condition}</td>
                  <td style={{ textAlign: "center" }}>{row.replacedParts}</td>
                  <td>{row.remarks}</td>
                </tr>
              </>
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
  const { kind } = data.dynamic;
  const equip = data.equip;

  // PFE و CYLS SET بيستخدموا PFEDocument لأنهم بحاجة الـ legend
  if (kind === "ITEMS_TABLE" && (equip === "PFE" || equip === "CYLS SET")) {
    return <PFEDocument data={data} />;
  }
  if (kind === "ITEMS_TABLE") return <ItemsTableDocument data={data} />;
  if (kind === "QTY_ONLY") return <QtyOnlyDocument data={data} />;
  if (kind === "SETS_CHECKLIST") return <SetsChecklistDocument data={data} />;
  if (kind === "CO2") return <CO2Document data={data} />;
  if (kind === "GANGWAY") return <GangwayDocument data={data} />;

  return null;
}
