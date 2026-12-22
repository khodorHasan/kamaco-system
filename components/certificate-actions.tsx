"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { BsThreeDotsVertical } from "react-icons/bs";
import { LuDownload, LuPencil, LuPrinter, LuTrash2 } from "react-icons/lu";
import {
  fetchCertificate,
  removeCertificate,
} from "@/app/actions/certificates";
import { downloadCertificateFile } from "@/lib/certificate-pdf";

const MENU_HEIGHT = 96;

type MenuPos = { top?: number; bottom?: number; right: number };

/** Print / PDF buttons and a "..." menu (Edit, Delete) for a table row. Clicks never reach the row. */
export function CertificateActions({
  id,
  certNo,
  ship,
}: {
  id: string;
  certNo?: string;
  ship?: string;
}) {
  const router = useRouter();
  const [pdfBusy, setPdfBusy] = useState(false);
  const [menu, setMenu] = useState<MenuPos | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [delBusy, setDelBusy] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current?.contains(target) ||
        menuBtnRef.current?.contains(target)
      )
        return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menu]);

  function toggleMenu() {
    if (menu) {
      setMenu(null);
      return;
    }
    const rect = menuBtnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const right = Math.max(8, window.innerWidth - rect.right);
    const flip = rect.bottom + MENU_HEIGHT + 8 > window.innerHeight;
    setMenu(
      flip
        ? { bottom: window.innerHeight - rect.top + 4, right }
        : { top: rect.bottom + 4, right },
    );
  }

  function flashError(message: string) {
    setError(message);
    setTimeout(() => setError(null), 5000);
  }

  async function handlePdf() {
    setPdfBusy(true);
    setError(null);
    try {
      const result = await fetchCertificate(id);
      if (!result.ok) {
        flashError(result.error);
        return;
      }
      await downloadCertificateFile(result.cert);
    } catch {
      flashError("Could not generate the PDF.");
    } finally {
      setPdfBusy(false);
    }
  }

  async function handleDelete() {
    setDelBusy(true);
    setDelError(null);
    const result = await removeCertificate(id);
    if (!result.ok) {
      setDelBusy(false);
      setDelError(result.error);
      return;
    }
    setDelBusy(false);
    setConfirming(false);
    router.refresh();
  }

  return (
    <div className="action-btns" onClick={(e) => e.stopPropagation()}>
      <a
        href={`/print/${id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="action-btn action-print"
      >
        <LuPrinter aria-hidden="true" /> Print
      </a>

      <button
        type="button"
        className="action-btn action-pdf"
        onClick={handlePdf}
        disabled={pdfBusy}
      >
        <LuDownload aria-hidden="true" /> {pdfBusy ? "Preparing…" : "PDF"}
      </button>

      <button
        ref={menuBtnRef}
        type="button"
        className="action-btn action-menu-btn"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={menu !== null}
        onClick={toggleMenu}
      >
        <BsThreeDotsVertical aria-hidden="true" />
      </button>

      {error && (
        <span className="action-error" role="alert">
          {error}
        </span>
      )}

      {menu &&
        createPortal(
          <div
            ref={menuRef}
            className="action-menu"
            role="menu"
            style={{ top: menu.top, bottom: menu.bottom, right: menu.right }}
          >
            <button
              type="button"
              role="menuitem"
              className="action-menu-item"
              onClick={() => {
                setMenu(null);
                router.push(`/dashboard/certificates/${id}?edit=1`);
              }}
            >
              <LuPencil aria-hidden="true" /> Edit
            </button>
            <button
              type="button"
              role="menuitem"
              className="action-menu-item danger"
              onClick={() => {
                setMenu(null);
                setDelError(null);
                setConfirming(true);
              }}
            >
              <LuTrash2 aria-hidden="true" /> Delete
            </button>
          </div>,
          document.body,
        )}

      {confirming &&
        createPortal(
          <div
            className="confirm-overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !delBusy)
                setConfirming(false);
            }}
          >
            <div className="confirm-box" role="alertdialog" aria-modal="true">
              <h3>Delete certificate?</h3>
              <p>
                {certNo && ship ? (
                  <>
                    Certificate <strong>{certNo}</strong> for{" "}
                    <strong>{ship}</strong>
                  </>
                ) : (
                  "This certificate"
                )}{" "}
                will be permanently deleted. This cannot be undone.
              </p>
              {delError && (
                <p className="form-error" role="alert">
                  {delError}
                </p>
              )}
              <div className="confirm-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={delBusy}
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={delBusy}
                  onClick={handleDelete}
                >
                  {delBusy ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
