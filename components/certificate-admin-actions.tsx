"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LuDownload, LuPencil, LuTrash2 } from "react-icons/lu";
import { NewCertificateModal } from "./new-certificate-modal";
import { removeCertificate } from "@/app/actions/certificates";
import { downloadCertificateFile } from "@/lib/certificate-pdf";
import type { Certificate } from "@/lib/types";

export function CertificateAdminActions({ cert }: { cert: Certificate }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [editing, setEditing] = useState(
    () => searchParams.get("edit") === "1",
  );
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Remove ?edit=1 so a refresh doesn't reopen the editor.
  useEffect(() => {
    if (searchParams.get("edit") === "1") {
      router.replace(pathname, { scroll: false });
    }
  }, [searchParams, pathname, router]);

  async function handleDelete() {
    setBusy(true);
    setError(null);
    const r = await removeCertificate(cert.id);
    if (!r.ok) {
      setBusy(false);
      setError(r.error);
      return;
    }
    router.replace("/dashboard/certificates");
    router.refresh();
  }

  async function handlePdf() {
    setPdfBusy(true);
    try {
      await downloadCertificateFile(cert);
    } catch {
      window.alert("Could not generate the PDF.");
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={handlePdf}
        disabled={pdfBusy}
      >
        <LuDownload aria-hidden="true" /> {pdfBusy ? "Preparing…" : "PDF"}
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setEditing(true)}
      >
        <LuPencil aria-hidden="true" /> Edit
      </button>
      <button
        type="button"
        className="btn btn-danger"
        onClick={() => setConfirming(true)}
      >
        <LuTrash2 aria-hidden="true" /> Delete
      </button>

      {editing && (
        <NewCertificateModal
          initial={cert}
          issuedBy={cert.issuedBy}
          existingCertCount={0}
          onClose={() => setEditing(false)}
          onSaved={() => setEditing(false)}
        />
      )}

      {confirming && (
        <div
          className="confirm-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setConfirming(false);
          }}
        >
          <div className="confirm-box" role="alertdialog" aria-modal="true">
            <h3>Delete certificate?</h3>
            <p>
              Certificate <strong>{cert.certNo}</strong> for{" "}
              <strong>{cert.ship}</strong> will be permanently deleted. This
              cannot be undone.
            </p>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={busy}
                onClick={handleDelete}
              >
                {busy ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
