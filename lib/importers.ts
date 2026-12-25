import { EQUIP_CONFIG } from "./certificate-config";
import {
  addPartRow,
  createEmptyDynamic,
  type CertificateDraft,
  type ComboDraft,
} from "./certificate-form";
import { norm, parseFireman } from "./parse-fireman";

// كل نوع جديد بينضاف هون
export function importCertificate(text: string, base: CertificateDraft) {
  if (!norm(text).includes("FIREMANSUIT")) return null;

  const equip = "FIREMAN SUIT";
  const config = EQUIP_CONFIG[equip];
  const empty = createEmptyDynamic(equip);
  if (config?.kind !== "COMBO" || empty?.kind !== "COMBO") return null;

  const presets = config.parts.find((p) => p.id === "outfit")?.presets ?? [];
  const data = parseFireman(
    text,
    presets.map((p) => p.description),
  );

  let dyn: ComboDraft = empty;
  if (data.suits.length > 0) {
    dyn = { ...dyn, parts: { ...dyn.parts, suits: [] } };
    for (const values of data.suits) {
      const next = addPartRow(dyn, equip, "suits");
      const rows = next.parts.suits;
      dyn = {
        ...next,
        parts: {
          ...next.parts,
          suits: [
            ...rows.slice(0, -1),
            { ...rows[rows.length - 1], ...values },
          ],
        },
      };
    }
  }
  // الكمية يلي ما انقرت بتضل فاضية، مش الافتراضية
  const outfit = (dyn.parts.outfit ?? []).map((r) => ({
    ...r,
    qty: data.outfit[norm(String(r.description ?? ""))] ?? "",
  }));

  const draft: CertificateDraft = {
    ...base,
    equip,
    ship: data.ship ?? "",
    imo: data.imo ?? "",
    dynamic: { ...dyn, parts: { ...dyn.parts, outfit } },
  };
  const note =
    `Imported ${data.suits.length} suits, ${Object.keys(data.outfit).length}/${presets.length} quantities. ` +
    `Supplier report: ${data.reportNo || "?"}. ` +
    "Date is set to today. " +
    "Check every field against the original.";
  return { draft, note };
}
