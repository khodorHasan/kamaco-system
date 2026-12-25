"use client";

import { useRef } from "react";
import { useAppContext } from "./app-context";
import { setPendingImport } from "@/lib/pending-import";

export function OpenCertificateButton() {
  const { openNewCertificate } = useAppContext();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 16 }}>
      <button
        type="button"
        className="btn btn-primary"
        onClick={openNewCertificate}
      >
        ➕ Open Certificate Form
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => inputRef.current?.click()}
      >
        ⬆ Upload Certificate
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setPendingImport(file);
          openNewCertificate();
        }}
      />
    </div>
  );
}
