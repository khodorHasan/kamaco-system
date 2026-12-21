"use client";

import { QRCodeSVG } from "qrcode.react";

export function CertQr({ id }: { id: string }) {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/+$/, "");
  const url = `${base}/verify/${id}`;
  return (
    <div className="cdoc-qr">
      <QRCodeSVG
        value={url}
        size={256}
        level="M"
        style={{ width: "100%", height: "auto", display: "block" }}
      />
    </div>
  );
}
