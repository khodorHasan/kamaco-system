import { Suspense } from "react";
import { LuPrinter } from "react-icons/lu";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CertificateDocument } from "@/components/certificate-document";
import { CertificateAdminActions } from "@/components/certificate-admin-actions";
import { requireUser } from "@/lib/auth";
import { getCertificate } from "@/lib/store";

type Params = { id: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const [cert] = await Promise.all([getCertificate(id), requireUser()]);
  return {
    title: cert
      ? `Certificate ${cert.certNo} — KAMACO`
      : "Certificate — KAMACO",
  };
}

async function CertificateContent({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const [cert] = await Promise.all([getCertificate(id), requireUser()]);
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
          <Link href="/dashboard/certificates" className="btn btn-ghost">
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
          <CertificateAdminActions
            cert={cert}
            issuedBy={cert.issuedBy}
            canDelete
          />
        </div>
      </div>

      <div className="cert-preview">
        <CertificateDocument data={cert} />
      </div>
    </>
  );
}

export default function CertificateViewPage({
  params,
}: {
  params: Promise<Params>;
}) {
  return (
    <Suspense fallback={<p style={{ padding: 28 }}>Loading…</p>}>
      <CertificateContent params={params} />
    </Suspense>
  );
}
