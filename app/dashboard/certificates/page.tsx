import type { Metadata } from "next";
import { CertificateTable } from "@/components/certificate-table";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Certificates — KAMACO" };

export default async function CertificatesPage() {
  const certs = await listCertificates();

  return (
    <>
      <div className="section-header">
        <div>
          <h1>All Certificates</h1>
          <p>Browse, search and manage all issued certificates</p>
        </div>
      </div>

      <CertificateTable certs={certs} title="Certificate Archive" />
    </>
  );
}
