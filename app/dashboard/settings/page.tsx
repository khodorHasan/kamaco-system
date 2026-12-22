import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getHeaderSettings } from "@/lib/header-settings";
import { HeaderSettingsForm } from "./header-settings-form";

export const metadata: Metadata = { title: "Settings — KAMACO" };

async function SettingsContent() {
  const [, header] = await Promise.all([requireUser(), getHeaderSettings()]);
  return <HeaderSettingsForm initial={header} />;
}

export default function SettingsPage() {
  return (
    <>
      <div className="section-header">
        <div>
          <h1>Settings</h1>
          <p>
            Certificate header. Changes apply to new certificates only; issued
            certificates keep the header they were issued with.
          </p>
        </div>
      </div>
      <Suspense fallback={<p style={{ padding: 28 }}>Loading…</p>}>
        <SettingsContent />
      </Suspense>
    </>
  );
}
