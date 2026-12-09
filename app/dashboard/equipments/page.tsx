import type { Metadata } from "next";
import { EquipmentsExplorer } from "@/components/equipments-explorer";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Equipments Archive — KAMACO" };

export default function EquipmentsPage() {
  const certs = listCertificates();

  return <EquipmentsExplorer certs={certs} />;
}
