import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

export async function downloadCertificatePdf(
  el: HTMLElement,
  filename: string,
) {
  const canvas = await html2canvas(el, {
    scale: 2,
    backgroundColor: "#ffffff",
    onclone: (_doc, cloned) => {
      cloned.style.zoom = "1"; // zoom بيخرّب الـ capture
      cloned.style.boxShadow = "none";
    },
  });

  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgH = (canvas.height * pageW) / canvas.width;
  const img = canvas.toDataURL("image/jpeg", 0.95);

  let offset = 0;
  pdf.addImage(img, "JPEG", 0, 0, pageW, imgH);
  while (imgH - offset > pageH) {
    offset += pageH;
    pdf.addPage();
    pdf.addImage(img, "JPEG", 0, -offset, pageW, imgH);
  }
  pdf.save(filename);
}
