"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LuCalendar,
  LuFileText,
  LuFolderCheck,
  LuArrowLeft,
} from "react-icons/lu";
import { CertificateActions } from "./certificate-actions";
import { EQUIPMENT_TYPES } from "@/lib/constants";
import type { Certificate } from "@/lib/types";
import { equipmentBadgeClass, formatCertDate } from "@/lib/utils";
import { serialSummary } from "@/lib/certificate-utils";

function getShortCode(equip: string): string {
  const clean = equip.replace(/[^a-zA-Z0-9]/g, "");
  if (clean.length <= 5) return clean.toUpperCase();
  const words = equip.split(/[\s.-]+/).filter(Boolean);
  if (words.length > 1)
    return words
      .map((w) => w[0])
      .join("")
      .slice(0, 5)
      .toUpperCase();
  return clean.slice(0, 5).toUpperCase();
}

export function EquipmentsExplorer({ certs }: { certs: Certificate[] }) {
  const router = useRouter();

  const equipmentList = useMemo(() => {
    const set = new Set<string>([
      ...EQUIPMENT_TYPES,
      ...certs.map((c) => c.equip),
    ]);
    return Array.from(set);
  }, [certs]);

  const availableYears = useMemo(() => {
    const set = new Set<number>(certs.map((c) => c.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [certs]);

  const [selectedYear, setSelectedYear] = useState<number | "ALL">("ALL");
  // null = عارض الـ grid | string = عارض الـ table لنوع محدد
  const [selectedEquip, setSelectedEquip] = useState<string | null>(null);

  const yearFilteredCerts = useMemo(() => {
    if (selectedYear === "ALL") return certs;
    return certs.filter((c) => c.year === selectedYear);
  }, [certs, selectedYear]);

  const equipCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of yearFilteredCerts) {
      counts[c.equip] = (counts[c.equip] || 0) + 1;
    }
    return counts;
  }, [yearFilteredCerts]);

  const displayedCerts = useMemo(() => {
    if (selectedEquip === null) return yearFilteredCerts;
    return yearFilteredCerts.filter((c) => c.equip === selectedEquip);
  }, [yearFilteredCerts, selectedEquip]);

  // ── VIEW: TABLE (عند اختيار equipment) ──────────────────────
  if (selectedEquip !== null) {
    return (
      <div>
        {/* Header مع back */}
        <div className="section-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSelectedEquip(null)}
            >
              <LuArrowLeft size={16} />
              Back to Equipments
            </button>
            <div>
              <h1>{selectedEquip}</h1>
              <p>
                {displayedCerts.length} certificate
                {displayedCerts.length === 1 ? "" : "s"}
                {selectedYear !== "ALL" ? ` · ${selectedYear}` : ""}
              </p>
            </div>
          </div>

          {/* Year switcher — يبقى ظاهر حتى في الـ table view */}
          <div className="year-switcher">
            <LuCalendar size={15} />
            <button
              type="button"
              className={`year-tab${selectedYear === "ALL" ? " active" : ""}`}
              onClick={() => setSelectedYear("ALL")}
            >
              All Years
            </button>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                className={`year-tab${selectedYear === yr ? " active" : ""}`}
                onClick={() => setSelectedYear(yr)}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <div className="table-header">
            <h2>{selectedEquip} Certificates</h2>
            <span className="count">
              {displayedCerts.length} record
              {displayedCerts.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>Cert No</th>
                  <th>Date</th>
                  <th>Ship Name</th>
                  <th>Flag</th>
                  <th>Equipment Type</th>
                  <th>Order Ref / Serial</th>
                  <th>Place</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedCerts.length === 0 ? (
                  <tr>
                    <td className="empty" colSpan={8}>
                      <LuFileText
                        size={18}
                        style={{ verticalAlign: "middle", marginRight: 6 }}
                      />
                      No certificates for {selectedEquip}
                      {selectedYear !== "ALL" ? ` in ${selectedYear}` : ""}.
                    </td>
                  </tr>
                ) : (
                  displayedCerts.map((c) => (
                    <tr
                      key={c.id}
                      className="clickable"
                      onClick={() =>
                        router.push(`/dashboard/certificates/${c.id}`)
                      }
                    >
                      <td>
                        <strong>{c.certNo}</strong>
                      </td>
                      <td>{formatCertDate(c.day, c.month, c.year)}</td>
                      <td className="ship-name">{c.ship}</td>
                      <td>{c.flag}</td>
                      <td>
                        <span
                          className={`badge ${equipmentBadgeClass(c.equip)}`}
                        >
                          {c.equip}
                        </span>
                      </td>
                      <td className="serial">
                        {c.orderRef}
                        {serialSummary(c) && ` · ${serialSummary(c)}`}
                      </td>
                      <td>{c.place}</td>
                      <td>
                        <CertificateActions id={c.id} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ── VIEW: GRID (الـ default) ─────────────────────────────────
  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Certificates by Equipment</h1>
          <p>
            {selectedYear === "ALL" ? "All years" : selectedYear}
            {" · "}
            {yearFilteredCerts.length} total certificates
          </p>
        </div>

        <div
          className="header-actions"
          style={{ alignItems: "center", flexWrap: "wrap" }}
        >
          <div className="year-switcher">
            <LuCalendar size={15} />
            <button
              type="button"
              className={`year-tab${selectedYear === "ALL" ? " active" : ""}`}
              onClick={() => setSelectedYear("ALL")}
            >
              All Years
            </button>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                className={`year-tab${selectedYear === yr ? " active" : ""}`}
                onClick={() => setSelectedYear(yr)}
              >
                {yr}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSelectedEquip(null)}
          >
            <LuFolderCheck size={16} />
            All ({yearFilteredCerts.length})
          </button>
        </div>
      </div>

      {/* Folders grid */}
      <div className="activity-section">
        <div className="folders-grid">
          {equipmentList.map((equip) => {
            const count = equipCounts[equip] || 0;
            const shortCode = getShortCode(equip);

            return (
              <button
                key={equip}
                type="button"
                onClick={() => setSelectedEquip(equip)}
                className={`folder-card${count === 0 ? " empty-folder" : ""}`}
              >
                <div className="folder-box">
                  <svg
                    viewBox="0 0 120 96"
                    className="folder-svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 14C8 9.58172 11.5817 6 16 6H42C45.3 6 48.3 7.6 50.1 10.3L54 16H104C108.418 16 112 19.5817 112 24V34H8V14Z"
                      fill="#F39C12"
                    />
                    <rect
                      x="8"
                      y="22"
                      width="104"
                      height="68"
                      rx="10"
                      fill="#FFC815"
                    />
                    <g transform="translate(42, 40)">
                      <rect
                        x="0"
                        y="0"
                        width="36"
                        height="32"
                        rx="4"
                        fill="#D98A00"
                        opacity="0.85"
                      />
                      <text
                        x="18"
                        y="19"
                        textAnchor="middle"
                        fill="#FFF"
                        fontSize="8"
                        fontWeight="700"
                      >
                        {shortCode}
                      </text>
                    </g>
                  </svg>
                  {count > 0 && <span className="folder-badge">{count}</span>}
                </div>
                <div className="folder-title">{equip}</div>
                <div className="folder-meta">
                  {count === 0
                    ? "No records"
                    : `${count} certificate${count === 1 ? "" : "s"}`}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
