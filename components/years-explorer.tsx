"use client";

import { useMemo, useState } from "react";
import { LuArrowLeft, LuCalendar } from "react-icons/lu";
import type { Certificate } from "@/lib/types";
import { CertificateTable } from "./certificate-table";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function YearsExplorer({ certs }: { certs: Certificate[] }) {
  const [year, setYear] = useState<number | "ALL">("ALL");
  const [month, setMonth] = useState<number | "ALL">("ALL");
  const [ship, setShip] = useState<string | null>(null);

  const years = useMemo(
    () => [...new Set(certs.map((c) => c.year))].sort((a, b) => b - a),
    [certs],
  );

  const scoped = useMemo(
    () =>
      certs.filter(
        (c) =>
          (year === "ALL" || c.year === year) &&
          (month === "ALL" || c.month === month),
      ),
    [certs, year, month],
  );

  const vessels = useMemo(() => {
    const map: Record<string, { name: string; flag: string; count: number }> =
      {};
    for (const c of scoped) {
      map[c.ship] ??= { name: c.ship, flag: c.flag, count: 0 };
      map[c.ship].count++;
    }
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [scoped]);

  const period =
    year === "ALL" && month === "ALL"
      ? "All time"
      : [month === "ALL" ? "" : MONTHS[month - 1], year === "ALL" ? "" : year]
          .filter(Boolean)
          .join(" ");

  // ── جدول السفينة ──
  if (ship !== null) {
    const shipCerts = scoped.filter((c) => c.ship === ship);
    return (
      <div>
        <div className="section-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShip(null)}
            >
              <LuArrowLeft size={16} /> Back
            </button>
            <div>
              <h1>{ship}</h1>
              <p>
                {period} · {shipCerts.length} certificate
                {shipCerts.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>

        <CertificateTable
          certs={shipCerts}
          hide={["year", "month", "flag"]}
          title={`${ship} — Certificates`}
        />
      </div>
    );
  }

  // ── مجلدات السفن ──
  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Archive</h1>
          <p>
            {period} · {vessels.length} vessel{vessels.length === 1 ? "" : "s"}{" "}
            · {scoped.length} certificates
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
              className={`year-tab${year === "ALL" ? " active" : ""}`}
              onClick={() => setYear("ALL")}
            >
              All Years
            </button>
            {years.map((y) => (
              <button
                key={y}
                type="button"
                className={`year-tab${year === y ? " active" : ""}`}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>

          <div className="filter-group" style={{ minWidth: 170 }}>
            <select
              aria-label="Month"
              value={month}
              onChange={(e) =>
                setMonth(
                  e.target.value === "ALL" ? "ALL" : Number(e.target.value),
                )
              }
            >
              <option value="ALL">All Months</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m} {i + 1}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="activity-section">
        <div className="folders-grid">
          {vessels.map((v) => (
            <button
              key={v.name}
              type="button"
              className="folder-card"
              onClick={() => setShip(v.name)}
            >
              <div className="folder-box">
                <svg
                  viewBox="0 0 120 96"
                  className="folder-svg"
                  aria-hidden="true"
                >
                  <path
                    d="M8 14C8 9.58 11.58 6 16 6H42C45.3 6 48.3 7.6 50.1 10.3L54 16H104C108.4 16 112 19.58 112 24V34H8V14Z"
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
                      {initials(v.name)}
                    </text>
                  </g>
                </svg>
                <span className="folder-badge">{v.count}</span>
              </div>
              <div className="folder-title">{v.name}</div>
              <div className="folder-meta">{v.flag}</div>
            </button>
          ))}

          {vessels.length === 0 && (
            <p style={{ color: "var(--text-soft)", fontSize: 13, padding: 20 }}>
              No vessels for {period}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
