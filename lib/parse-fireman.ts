export interface FiremanImport {
  ship?: string;
  imo?: string;
  reportNo?: string;
  suits: Record<string, string>[];
  outfit: Record<string, string>; // description (normalized) → qty
}

export const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

function validImo(imo: string) {
  const sum = [...imo.slice(0, 6)].reduce(
    (a, d, i) => a + Number(d) * (7 - i),
    0,
  );
  return sum % 10 === Number(imo[6]);
}

export function parseFireman(
  text: string,
  descriptions: string[],
): FiremanImport {
  const result: FiremanImport = { suits: [], outfit: {} };
  const header = text.match(
    /^\s*20\d\d\s+(?:\d{1,2}\s+){0,2}(.+?)\s+(\d{7})\b[ \t]*(\S*)/m,
  );
  if (header) {
    result.ship = header[1].trim();
    if (validImo(header[2])) result.imo = header[2];
    result.reportNo = header[3];
  }
  for (const line of text.split("\n")) {
    const suit = line.match(
      /([A-Z0-9][A-Z0-9-]{3,})\s+FIREMAN SUIT\s+(\S+)\s+(\S+)\s+([A-Z]+)/,
    );
    if (suit) {
      result.suits.push({
        maker: suit[1],
        type: "FIREMAN SUIT",
        serial: suit[2],
        mnfDate: suit[3],
        condition: suit[4],
      });
      continue;
    }
    const found = descriptions.find((d) => norm(line).includes(norm(d)));
    const qty = line.match(/(\d+)\s*(PCS|PAIR)\b/i);
    if (found && qty)
      result.outfit[norm(found)] = `${qty[1]} ${qty[2].toUpperCase()}`;
  }
  return result;
}
