"use client";

import { QRCodeSVG } from "qrcode.react";

export function CertQr({ id }: { id: string }) {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";
  // عدّل المسار حسب صفحة الـ view عندك
  const url = `${base}/certificates/${id}`;
  return (
    <div className="cdoc-qr">
      <QRCodeSVG value={url} size={84} level="M" />
      <div className="cdoc-qr-caption">Scan to verify</div>
    </div>
  );
}
