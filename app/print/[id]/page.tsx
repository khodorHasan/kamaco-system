import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CertificateDocument } from "@/components/certificate-document";
import { requireUser } from "@/lib/auth";
import { getCertificate } from "@/lib/store";
import { AutoPrint } from "./auto-print";

export const metadata: Metadata = { title: "KAMACO Certificate" };

/** Standalone print view, opened in a new tab from the table and certificate pages. */
export default async function PrintCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const cert = getCertificate(id);
  if (!cert) notFound();

  return (
    <div className="print-page">
      <CertificateDocument data={cert} />
      <AutoPrint />
    </div>
  );
}
