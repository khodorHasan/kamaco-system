// يعمل بالمتصفح فقط
export async function ocrPdf(file: File): Promise<string> {
  if (file.size > 10 * 1024 * 1024)
    throw new Error("File is larger than 10MB.");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  const { createWorker, PSM } = await import("tesseract.js");

  const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const worker = await createWorker("eng");
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
    const pdf = await task.promise;
    let text = "";
    for (let n = 1; n <= Math.min(pdf.numPages, 5); n++) {
      const page = await pdf.getPage(n);
      const viewport = page.getViewport({ scale: 300 / 72 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvas, viewport }).promise;
      text += (await worker.recognize(canvas)).data.text + "\n";
    }
    return text;
  } finally {
    await worker.terminate();
    await task.destroy();
  }
}
