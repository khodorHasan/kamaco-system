import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

const MARGIN_MM = 12; // margin on every side

export async function downloadCertificatePdf(
  el: HTMLElement,
  filename: string,
) {
  const canvas = await html2canvas(el, {
    scale: 2,
    backgroundColor: "#ffffff",
    onclone: (_doc, cloned) => {
      cloned.style.zoom = "1"; // zoom breaks the capture
      cloned.style.boxShadow = "none";
      cloned.style.padding = "0"; // the PDF margin replaces the on-screen padding
    },
  });

  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  const contentW = pageW - MARGIN_MM * 2;
  const contentH = pageH - MARGIN_MM * 2;

  // Height of the whole image when scaled to the content width
  const imgH = (canvas.height * contentW) / canvas.width;
  const pxPerMm = canvas.width / contentW;

  let offset = 0; // mm already printed
  let first = true;

  while (offset < imgH - 0.1) {
    const sliceH = Math.min(contentH, imgH - offset);

    // Cut this page's slice out of the big canvas
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = Math.round(sliceH * pxPerMm);
    const ctx = slice.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(
      canvas,
      0,
      Math.round(offset * pxPerMm),
      canvas.width,
      slice.height,
      0,
      0,
      slice.width,
      slice.height,
    );

    if (!first) pdf.addPage();
    pdf.addImage(
      slice.toDataURL("image/jpeg", 0.95),
      "JPEG",
      MARGIN_MM,
      MARGIN_MM,
      contentW,
      sliceH,
    );

    offset += sliceH;
    first = false;
  }

  pdf.save(filename);
}
