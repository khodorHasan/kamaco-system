import type { Metadata } from "next";
import { YearsExplorer } from "@/components/years-explorer";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Years Archive — KAMACO" };

export default async function YearsPage() {
  const certs = await listCertificates();

  return <YearsExplorer certs={certs} />;
}
