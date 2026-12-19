import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CertificateDocument } from "@/components/certificate-document";
import { requireUser } from "@/lib/auth";
import { getCertificate } from "@/lib/store";
import { AutoPrint } from "./auto-print";

export const metadata: Metadata = { title: "KAMACO Certificate" };

async function PrintContent({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const cert = await getCertificate(id);
  if (!cert) notFound();

  return (
    <div className="print-page">
      <CertificateDocument data={cert} />
      <AutoPrint />
    </div>
  );
}

export default function PrintCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Loading certificate…</p>}>
      <PrintContent params={params} />
    </Suspense>
  );
}
