"use client";

import { useAppContext } from "./app-context";

export function OpenCertificateButton() {
  const { openNewCertificate } = useAppContext();
  return (
    <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={openNewCertificate}>
      ➕ Open Certificate Form
    </button>
  );
}
