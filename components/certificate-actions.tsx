"use client";

import Link from "next/link";

/** View and Print buttons for a certificate row. Clicks here do not bubble to the row. */
export function CertificateActions({ id }: { id: string }) {
  return (
    <div className="action-btns" onClick={(e) => e.stopPropagation()}>
      <Link
        href={`/dashboard/certificates/${id}`}
        className="action-btn action-view"
      >
        👁 View
      </Link>
      <a
        href={`/print/${id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="action-btn action-print"
      >
        🖨 Print
      </a>
    </div>
  );
}
