"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NewCertificateModal } from "./new-certificate-modal";
import { removeCertificate } from "@/app/actions/certificates";
import type { Certificate } from "@/lib/types";

export function CertificateAdminActions({
  cert,
  issuedBy,
  canDelete,
}: {
  cert: Certificate;
  issuedBy: string;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => setEditing(true)}
      >
        ✎ Edit
      </button>
      {canDelete && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => setConfirming(true)}
        >
          🗑 Delete
        </button>
      )}

      {editing && (
        <NewCertificateModal
          initial={cert}
          issuedBy={issuedBy}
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
