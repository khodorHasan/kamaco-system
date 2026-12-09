import type { Metadata } from "next";
import { OpenCertificateButton } from "@/components/open-certificate-button";

export const metadata: Metadata = { title: "New Certificate — KAMACO" };

export default function NewCertificatePage() {
  return (
    <>
      <div className="section-header">
        <div>
          <h1>New Certificate</h1>
          <p>Fill in the form to issue a new KAMACO certificate</p>
        </div>
      </div>

      <div className="card">
        <p style={{ color: "var(--text-soft)", fontSize: 14 }}>
          Use the <strong>New Certificate</strong> button at the top-right, or
          click below to open the form:
        </p>
        <OpenCertificateButton />
      </div>
    </>
  );
}
