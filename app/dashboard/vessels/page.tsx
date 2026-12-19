import type { Metadata } from "next";
import { VesselsExplorer } from "@/components/vessels-explorer";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Vessels — KAMACO" };

export default async function VesselsPage() {
  const certs = await listCertificates();
  return <VesselsExplorer certs={certs} />;
}
