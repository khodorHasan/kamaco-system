"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LuFileText, LuArrowLeft } from "react-icons/lu";
import { CertificateActions } from "./certificate-actions";
import type { CertSummary } from "@/lib/types";
import { equipmentBadgeClass, formatCertDate } from "@/lib/utils";
import { serialSummary } from "@/lib/certificate-utils";
import { CertificateTable } from "./certificate-table";

function getShipInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function VesselsExplorer({ certs }: { certs: CertSummary[] }) {
  const router = useRouter();

  // null = grid | string = table لسفينة محددة
  const [selectedShip, setSelectedShip] = useState<string | null>(null);

  const vessels = useMemo(() => {
    const map: Record<
      string,
      {
        name: string;
        flag: string;
        callSign: string;
        imo: string;
        count: number;
        lastYear: number;
      }
    > = {};
    for (const c of certs) {
      if (!map[c.ship]) {
        map[c.ship] = {
          name: c.ship,
          flag: c.flag,
          callSign: c.callSign,
          imo: c.imo,
          count: 0,
          lastYear: c.year,
        };
      }
      map[c.ship].count++;
      if (c.year > map[c.ship].lastYear) map[c.ship].lastYear = c.year;
    }
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [certs]);

  const displayedCerts = useMemo(
    () => (selectedShip ? certs.filter((c) => c.ship === selectedShip) : []),
    [certs, selectedShip],
  );

  const selectedVessel = vessels.find((v) => v.name === selectedShip);

  // ── VIEW: TABLE ──────────────────────────────────────────────
  if (selectedShip !== null) {
    return (
      <div>
        <div className="section-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSelectedShip(null)}
            >
              <LuArrowLeft size={16} />
              Back to Vessels
            </button>
            <div>
              <h1>{selectedShip}</h1>
              <p>
                {selectedVessel?.flag} · IMO {selectedVessel?.imo} ·{" "}
                {displayedCerts.length} certificate
                {displayedCerts.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>

        <CertificateTable
          certs={displayedCerts}
          hide={["flag"]}
          title={`${selectedShip} — Certificates`}
        />
      </div>
    );
  }

  // ── VIEW: GRID ───────────────────────────────────────────────
  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Vessels</h1>
          <p>
            {vessels.length} vessel{vessels.length === 1 ? "" : "s"} ·{" "}
            {certs.length} total certificates
          </p>
        </div>
      </div>

      <div className="activity-section">
        <div className="folders-grid">
          {vessels.map((v) => (
            <button
              key={v.name}
              type="button"
              onClick={() => setSelectedShip(v.name)}
              className="folder-card"
            >
              <div className="folder-box">
                <svg
                  viewBox="0 0 120 96"
                  className="folder-svg"
                  aria-hidden="true"
                >
                  {/* نفس شكل المجلد الأصفر بس بأيقونة سفينة */}
                  <path
                    d="M8 14C8 9.58172 11.5817 6 16 6H42C45.3 6 48.3 7.6 50.1 10.3L54 16H104C108.418 16 112 19.5817 112 24V34H8V14Z"
                    fill="#1A5276"
                  />
                  <rect
                    x="8"
                    y="22"
                    width="104"
                    height="68"
                    rx="10"
                    fill="#2980B9"
                  />
                  <g transform="translate(36, 36)">
                    <rect
                      x="0"
                      y="0"
                      width="48"
                      height="36"
                      rx="4"
                      fill="#1A5276"
                      opacity="0.85"
                    />
                    <text
                      x="24"
                      y="22"
                      textAnchor="middle"
                      fill="#FFF"
                      fontSize="9"
                      fontWeight="700"
                    >
                      {getShipInitials(v.name)}
                    </text>
                  </g>
                </svg>
                <span
                  className="folder-badge"
                  style={{ background: "var(--navy)" }}
                >
                  {v.count}
                </span>
              </div>
              <div className="folder-title">{v.name}</div>
              <div className="folder-meta">{v.flag}</div>
            </button>
          ))}

          {vessels.length === 0 && (
            <p
              style={{
                color: "var(--text-soft)",
                fontSize: "13px",
                padding: "20px",
              }}
            >
              No vessels found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
