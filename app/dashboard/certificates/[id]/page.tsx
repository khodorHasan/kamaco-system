import { LuPrinter } from "react-icons/lu";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CertificateDocument } from "@/components/certificate-document";
import { getCertificate } from "@/lib/store";

type Params = { id: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const cert = getCertificate(id);
  return {
    title: cert
      ? `Certificate ${cert.certNo} — KAMACO`
      : "Certificate — KAMACO",
  };
}

export default async function CertificateViewPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const cert = getCertificate(id);
  if (!cert) notFound();

  return (
    <>
      <div className="section-header">
        <div>
          <h1>Certificate {cert.certNo}</h1>
          <p>
            {cert.ship} · {cert.equip}
          </p>
        </div>
        <div className="header-actions">
          <Link href="/certificates" className="btn btn-ghost">
            ← Back
          </Link>
          <a
            href={`/print/${cert.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            <LuPrinter aria-hidden="true" /> Print
          </a>
        </div>
      </div>

      <div className="cert-preview">
        <CertificateDocument data={cert} />
      </div>
    </>
  );
}
