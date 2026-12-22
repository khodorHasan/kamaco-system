"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { CertificateActions } from "./certificate-actions";
import { EQUIPMENT_TYPES } from "@/lib/constants";
import type { Certificate, CertSummary } from "@/lib/types";
import { equipmentBadgeClass, formatCertDate } from "@/lib/utils";
import { Combobox } from "./combobox";

interface Filters {
  search: string;
  year: string;
  month: string;
  type: string;
  flag: string;
}

type FilterKey = "year" | "month" | "type" | "flag";

const EMPTY_FILTERS: Filters = {
  search: "",
  year: "",
  month: "",
  type: "",
  flag: "",
};

const MONTH_OPTIONS = [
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

export function CertificateTable({
  certs,
  hide = [],
  title = "Certificates",
  basePath = "/dashboard/certificates",
}: {
  // certs: Certificate[];
  certs: CertSummary[];
  hide?: FilterKey[];
  title?: string;
  basePath?: string;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  const years = useMemo(
    () => [...new Set(certs.map((c) => c.year))].sort((a, b) => b - a),
    [certs],
  );
  const flags = useMemo(
    () => [...new Set(certs.map((c) => c.flag))].sort(),
    [certs],
  );

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return certs.filter((c) => {
      if (
        query &&
        ![c.ship, c.certNo, c.orderRef].some((v) =>
          v.toLowerCase().includes(query),
        ) &&
        !c.serials.some((s) => s.toLowerCase().includes(query))
      )
        return false;
      if (filters.year && String(c.year) !== filters.year) return false;
      if (filters.month && String(c.month) !== filters.month) return false;
      if (filters.type && c.equip !== filters.type) return false;
      if (filters.flag && c.flag !== filters.flag) return false;
      return true;
    });
  }, [certs, filters]);

  const update =
    (key: keyof Filters) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setFilters((f) => ({ ...f, [key]: e.target.value }));

  return (
    <>
      <div className="filter-bar">
        <h3>Filter Certificates</h3>

        <div className="filter-group">
          <label htmlFor="f-search">Search (ship / serial)</label>
          <input
            id="f-search"
            type="text"
            placeholder="Sea Rose 1, SN-0012…"
            value={filters.search}
            onChange={update("search")}
          />
        </div>

        {!hide.includes("year") && (
          <div className="filter-group">
            <label htmlFor="f-year">Year</label>
            <select id="f-year" value={filters.year} onChange={update("year")}>
              <option value="">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        {!hide.includes("month") && (
          <div className="filter-group">
            <label htmlFor="f-month">Month</label>
            <select
              id="f-month"
              value={filters.month}
              onChange={update("month")}
            >
              <option value="">All Months</option>
              {MONTH_OPTIONS.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name} {i + 1}
                </option>
              ))}
            </select>
          </div>
        )}

        {!hide.includes("type") && (
          <div className="filter-group">
            <label htmlFor="f-type">Equipment Type</label>
            <select id="f-type" value={filters.type} onChange={update("type")}>
              <option value="">All Types</option>
              {EQUIPMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        )}

        {!hide.includes("flag") && (
          <div className="filter-group">
            <label htmlFor="f-flag">Flag</label>
            <Combobox
              id="f-flag"
              value={filters.flag}
              onChange={(v) => setFilters((f) => ({ ...f, flag: v }))}
              options={flags}
              allLabel="All Flags"
            />
          </div>
        )}
      </div>

      <div className="table-wrap">
        <div className="table-header">
          <h2>{title}</h2>
          <span className="count">
            {filtered.length} record{filtered.length === 1 ? "" : "s"}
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
                <th>Serial / Order Ref</th>
                <th>Place</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td className="empty" colSpan={8}>
                    No certificates match these filters.
                  </td>
                </tr>
              )}
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className="clickable"
                  onClick={() => router.push(`${basePath}/${c.id}`)}
                >
                  <td>
                    <strong>{c.certNo}</strong>
                  </td>
                  <td>{formatCertDate(c.day, c.month, c.year)}</td>
                  <td className="ship-name">{c.ship}</td>
                  <td>{c.flag}</td>
                  <td>
                    <span className={`badge ${equipmentBadgeClass(c.equip)}`}>
                      {c.equip}
                    </span>
                  </td>
                  <td className="serial">
                    {c.serials.length > 0
                      ? c.serials.length > 1
                        ? `${c.serials[0]} +${c.serials.length - 1}`
                        : c.serials[0]
                      : c.orderRef}
                  </td>
                  <td>{c.place}</td>
                  <td>
                    <CertificateActions
                      id={c.id}
                      certNo={c.certNo}
                      ship={c.ship}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
