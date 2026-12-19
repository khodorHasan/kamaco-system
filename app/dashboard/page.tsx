import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CertificateTable } from "@/components/certificate-table";
import { StatsCards } from "@/components/stats-cards";
import { computeDashboardStats } from "@/lib/stats";
import { listCertificates } from "@/lib/store";

export const metadata: Metadata = { title: "Dashboard — KAMACO" };

async function DashboardContent() {
  await connection(); // لازم قبل أي new Date()
  const certs = await listCertificates();
  const stats = computeDashboardStats(certs, new Date());

  return (
    <>
      <StatsCards stats={stats} />
      <CertificateTable certs={certs} />
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p style={{ padding: 28 }}>Loading…</p>}>
      <DashboardContent />
    </Suspense>
  );
}
