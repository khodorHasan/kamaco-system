// app/dashboard/layout.tsx
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { listCertificates } from "@/lib/store";
import { AppShell } from "@/components/app-shell";

async function AuthedShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const existingCertCount = (await listCertificates()).length;

  return (
    <AppShell user={user} existingCertCount={existingCertCount}>
      {children}
    </AppShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <AuthedShell>{children}</AuthedShell>
    </Suspense>
  );
}
