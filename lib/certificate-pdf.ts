import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { CertificateDocument } from "@/components/certificate-document";
import { certFileName } from "./cert-filename";
import { downloadCertificatePdf } from "./download-pdf";
import type { Certificate } from "./types";

function waitForImages(root: HTMLElement, timeoutMs = 5000): Promise<void> {
  const pending = Array.from(root.querySelectorAll("img")).map((img) =>
    img.complete
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }),
  );
  return Promise.race([
    Promise.all(pending).then(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

/** Renders the certificate off-screen and saves it as e.g. FIREMAN-SUIT_2026-12-19.pdf. Client only. */
export async function downloadCertificateFile(
  cert: Certificate,
): Promise<void> {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "position:absolute;left:-10000px;top:0;width:700px;pointer-events:none;";
  document.body.appendChild(host);
  const root = createRoot(host);

  try {
    flushSync(() =>
      root.render(createElement(CertificateDocument, { data: cert })),
    );
    const el = host.querySelector<HTMLElement>(".cdoc");
    if (!el) throw new Error("Certificate could not be rendered");

    await waitForImages(el);
    if (document.fonts?.ready) await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => resolve()),
    );

    const name = certFileName(cert.equip, cert.day, cert.month, cert.year);
    await downloadCertificatePdf(el, `${name}.pdf`);
  } finally {
    root.unmount();
    host.remove();
  }
}
