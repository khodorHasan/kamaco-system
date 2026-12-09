import type { Metadata } from "next";
import { YearsExplorer } from "@/components/years-explorer";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Years Archive — KAMACO" };

export default function YearsPage() {
  const certs = listCertificates();

  return <YearsExplorer certs={certs} />;
}
