import { LuShip } from "react-icons/lu";
import type { Metadata } from "next";
import { buildVessels } from "@/lib/stats";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Shipments — KAMACO" };

export default async function ShipmentsPage() {
  const vessels = buildVessels(await listCertificates());

  return (
    <>
      <div className="section-header">
        <div>
          <h1>Shipments</h1>
          <p>All vessels serviced by KAMACO</p>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-header">
          <h2>Vessel Registry</h2>
          <span className="count">{vessels.length} vessels</span>
        </div>
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>Ship Name</th>
                <th>Flag</th>
                <th>Call Sign</th>
                <th>IMO</th>
                <th>Certificates</th>
                <th>Last Service</th>
              </tr>
            </thead>
            <tbody>
              {vessels.length === 0 && (
                <tr>
                  <td className="empty" colSpan={6}>
                    No vessels yet.
                  </td>
                </tr>
              )}
              {vessels.map((v) => (
                <tr key={v.name}>
                  <td className="ship-name">
                    <LuShip aria-hidden="true" /> {v.name}
                  </td>
                  <td>{v.flag}</td>
                  <td className="serial">{v.callSign}</td>
                  <td className="serial">{v.imo}</td>
                  <td>
                    <span className="count-pill">{v.count}</span>
                  </td>
                  <td>{v.lastService}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
