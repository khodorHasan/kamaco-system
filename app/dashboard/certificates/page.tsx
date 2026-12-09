import type { Metadata } from "next";
import { CertificateActions } from "@/components/certificate-actions";
import { equipmentBadgeClass, formatCertDate } from "@/lib/utils";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Certificates — KAMACO" };

export default function CertificatesPage() {
  const certs = listCertificates();

  return (
    <>
      <div className="section-header">
        <div>
          <h1>All Certificates</h1>
          <p>Browse, search and manage all issued certificates</p>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-header">
          <h2>Certificate Archive</h2>
          <span className="count">{certs.length} total</span>
        </div>
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>Cert No</th>
                <th>Date</th>
                <th>Ship</th>
                <th>Flag</th>
                <th>Type</th>
                <th>IMO</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {certs.length === 0 && (
                <tr>
                  <td className="empty" colSpan={7}>No certificates have been issued yet.</td>
                </tr>
              )}
              {certs.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.certNo}</strong></td>
                  <td>{formatCertDate(c.day, c.month, c.year)}</td>
                  <td className="ship-name">{c.ship}</td>
                  <td>{c.flag}</td>
                  <td><span className={`badge ${equipmentBadgeClass(c.equip)}`}>{c.equip}</span></td>
                  <td className="serial">{c.imo}</td>
                  <td><CertificateActions id={c.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
