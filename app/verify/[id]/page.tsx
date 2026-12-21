import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 16,
        padding: "10px 0",
        borderBottom: "1px solid #eef2f6",
      }}
    >
      <span style={{ color: "#5a6a7a", fontSize: 13 }}>{label}</span>
      <strong
        style={{ fontSize: 14, textAlign: "right", wordBreak: "break-word" }}
      >
        {value || "—"}
      </strong>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8f9fa",
        padding: "24px 16px",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 480,
          background: "#fff",
          borderRadius: 12,
          padding: 24,
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>KAMACO S.A.R.L</div>
          <div style={{ fontSize: 12, color: "#5a6a7a" }}>
            Certificate Verification
          </div>
        </div>
        {children}
      </div>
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
        marginBottom: 16,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 16 }}>{title}</div>
      <div style={{ fontSize: 13, marginTop: 4 }}>{text}</div>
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
          Verified: {timeFmt.format(now)} (Beirut time)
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
  const expiryDate = new Date(expiresAt);

  return (
    <Shell>
      {expired ? (
        <Banner
          tone="expired"
          title="Certificate found, but expired"
          text={`Valid for ${months} months from the service date.`}
        />
      ) : (
        <Banner
          tone="valid"
          title="Certificate found in our records"
          text="Now compare every detail below with your paper copy. If anything differs, the paper is not genuine."
        />
      )}

      <Row label="Certificate No" value={cert.certNo} />
      <Row
        label="Date of service"
        value={`${cert.day} ${MONTHS[cert.month - 1] ?? cert.month} ${cert.year}`}
      />
      <Row
        label={expired ? "Expired on" : "Valid until"}
        value={`${expiryDate.getUTCDate()} ${MONTHS[expiryDate.getUTCMonth()]} ${expiryDate.getUTCFullYear()}`}
      />
      <Row label="Equipment" value={cert.equip} />
      <Row label="Ship's name" value={cert.ship} />
      <Row label="Flag" value={cert.flag} />
      <Row label="Call sign" value={cert.callSign} />
      <Row label="IMO No" value={cert.imo} />
      <Row label="Place of service" value={cert.place} />
      <Row label="Order ref" value={cert.orderRef} />
      {cert.serials.length > 0 && (
        <Row label="Serial numbers" value={cert.serials.join(", ")} />
      )}

      <p
        style={{
          fontSize: 12,
          color: "#5a6a7a",
          marginTop: 16,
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
