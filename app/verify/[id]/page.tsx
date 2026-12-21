import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CertificateDocument } from "@/components/certificate-document";
import { FitToWidth } from "@/components/fit-to-width";
import { EQUIP_CONFIG } from "@/lib/certificate-config";
import { getCertificateForVerification } from "@/lib/store";

export const metadata: Metadata = {
  title: "Certificate Verification — KAMACO",
  robots: { index: false, follow: false },
};

type Params = { id: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Beirut",
});

const COLORS = {
  valid: { bg: "#eafaf1", border: "#27ae60", text: "#1e8449" },
  expired: { bg: "#fef9e7", border: "#e67e22", text: "#7d6608" },
  invalid: { bg: "#fdedec", border: "#c0392b", text: "#922b21" },
} as const;

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8f9fa",
        padding: "16px 12px 32px",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <div style={{ width: "100%", maxWidth: 760 }}>{children}</div>
    </main>
  );
}

function Banner({
  tone,
  title,
  text,
}: {
  tone: keyof typeof COLORS;
  title: string;
  text: string;
}) {
  const c = COLORS[tone];
  return (
    <div
      role="status"
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
        borderRadius: 8,
        padding: "14px 16px",
        marginBottom: 14,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 16 }}>{title}</div>
      <div style={{ fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{text}</div>
    </div>
  );
}

async function VerifyContent({ params }: { params: Promise<Params> }) {
  await connection();
  const { id } = await params;
  const now = Date.now();

  const cert = UUID_RE.test(id)
    ? await getCertificateForVerification(id)
    : null;

  if (!cert) {
    return (
      <Shell>
        <Banner
          tone="invalid"
          title="Certificate not found"
          text="This certificate does not exist in our records. Do not rely on the paper copy. Contact KAMACO to confirm."
        />
        <p style={{ fontSize: 12, color: "#5a6a7a" }}>
          Checked: {timeFmt.format(now)} (Beirut time)
        </p>
      </Shell>
    );
  }

  const cfg = EQUIP_CONFIG[cert.equip];
  const months =
    cfg && "validity" in cfg && typeof cfg.validity === "number"
      ? cfg.validity
      : 12;
  const expiresAt = Date.UTC(cert.year, cert.month - 1 + months, cert.day);
  const expired = now > expiresAt;
  const exp = new Date(expiresAt);
  const expText = `${exp.getUTCDate()} ${MONTHS[exp.getUTCMonth()]} ${exp.getUTCFullYear()}`;

  return (
    <Shell>
      {expired ? (
        <Banner
          tone="expired"
          title="Certificate found, but expired"
          text={`Validity ended on ${expText} (${months} months from the service date).`}
        />
      ) : (
        <Banner
          tone="valid"
          title="Certificate found in our records"
          text={`Valid until ${expText}. Compare every detail below with your paper copy. If anything differs, the paper is not genuine.`}
        />
      )}

      <div
        style={{
          background: "#fff",
          border: "1px solid #d5dce4",
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        <FitToWidth>
          <CertificateDocument data={cert} />
        </FitToWidth>
      </div>

      <p
        style={{
          fontSize: 12,
          color: "#5a6a7a",
          marginTop: 14,
          lineHeight: 1.6,
        }}
      >
        Verified live on {timeFmt.format(now)} (Beirut time). Scan the QR code
        on the paper certificate yourself. Do not trust a screenshot or a link
        sent to you, and check that the address bar shows our official website.
      </p>
    </Shell>
  );
}

export default function VerifyPage({ params }: { params: Promise<Params> }) {
  return (
    <Suspense
      fallback={
        <Shell>
          <p>Verifying…</p>
        </Shell>
      }
    >
      <VerifyContent params={params} />
    </Suspense>
  );
}
