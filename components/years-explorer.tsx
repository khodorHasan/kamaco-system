"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LuCalendar, LuFileText, LuArrowLeft } from "react-icons/lu";
import { CertificateActions } from "./certificate-actions";
import type { Certificate } from "@/lib/types";
import { equipmentBadgeClass, formatCertDate } from "@/lib/utils";
import { serialSummary } from "@/lib/certificate-utils";

const MONTHS = [
  { num: 1, name: "January", short: "JAN" },
  { num: 2, name: "February", short: "FEB" },
  { num: 3, name: "March", short: "MAR" },
  { num: 4, name: "April", short: "APR" },
  { num: 5, name: "May", short: "MAY" },
  { num: 6, name: "June", short: "JUN" },
  { num: 7, name: "July", short: "JUL" },
  { num: 8, name: "August", short: "AUG" },
  { num: 9, name: "September", short: "SEP" },
  { num: 10, name: "October", short: "OCT" },
  { num: 11, name: "November", short: "NOV" },
  { num: 12, name: "December", short: "DEC" },
];

export function YearsExplorer({ certs }: { certs: Certificate[] }) {
  const router = useRouter();

  const availableYears = useMemo(() => {
    const set = new Set<number>([2026, ...certs.map((c) => c.year)]);
    return Array.from(set).sort((a, b) => b - a);
  }, [certs]);

  const [selectedYear, setSelectedYear] = useState<number>(2026);
  // null = grid | number = table view لشهر محدد
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const yearCerts = useMemo(
    () => certs.filter((c) => c.year === selectedYear),
    [certs, selectedYear],
  );

  const monthCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const c of yearCerts) counts[c.month] = (counts[c.month] || 0) + 1;
    return counts;
  }, [yearCerts]);

  const displayedCerts = useMemo(
    () => yearCerts.filter((c) => c.month === selectedMonth),
    [yearCerts, selectedMonth],
  );

  const activeMonthName = MONTHS.find((m) => m.num === selectedMonth)?.name;

  // ── Year switcher — مشترك بين الـ views ─────────────────────
  const YearSwitcher = (
    <div className="year-switcher">
      <LuCalendar size={15} />
      {availableYears.map((yr) => (
        <button
          key={yr}
          type="button"
          className={`year-tab${selectedYear === yr ? " active" : ""}`}
          onClick={() => {
            setSelectedYear(yr);
            setSelectedMonth(null);
          }}
        >
          {yr}
        </button>
      ))}
    </div>
  );

  // ── VIEW: TABLE ──────────────────────────────────────────────
  if (selectedMonth !== null) {
    return (
      <div>
        <div className="section-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSelectedMonth(null)}
            >
              <LuArrowLeft size={16} />
              Back to {selectedYear}
            </button>
            <div>
              <h1>
                {activeMonthName} {selectedYear}
              </h1>
              <p>
                {displayedCerts.length} certificate
                {displayedCerts.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
          {YearSwitcher}
        </div>

        <div className="table-wrap">
          <div className="table-header">
            <h2>
              {activeMonthName} {selectedYear} Certificates
            </h2>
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
                      No certificates for {activeMonthName} {selectedYear}.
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

  // ── VIEW: GRID ───────────────────────────────────────────────
  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Archive by Year</h1>
          <p>
            {yearCerts.length} certificates in {selectedYear}
          </p>
        </div>
        {YearSwitcher}
      </div>

      <div className="activity-section">
        <div className="folders-grid">
          {MONTHS.map((m) => {
            const count = monthCounts[m.num] || 0;
            return (
              <button
                key={m.num}
                type="button"
                onClick={() => setSelectedMonth(m.num)}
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
                    <g transform="translate(46, 40)">
                      <rect
                        x="0"
                        y="0"
                        width="28"
                        height="32"
                        rx="4"
                        fill="#D98A00"
                        opacity="0.85"
                      />
                      <text
                        x="14"
                        y="19"
                        textAnchor="middle"
                        fill="#FFF"
                        fontSize="8.5"
                        fontWeight="700"
                      >
                        {m.short}
                      </text>
                    </g>
                  </svg>
                  {count > 0 && <span className="folder-badge">{count}</span>}
                </div>
                <div className="folder-title">{m.name}</div>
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
