export interface VocabItem {
  hindi: string;
  roman: string;
  english: string;
}

const clean = (s: string) => s.replace(/\*\*|__|`/g, "").trim();
const isDevanagari = (s: string) => /[\u0900-\u097F]/.test(s);

/**
 * Reads vocabulary out of the markdown tables in a lesson. A table counts as vocabulary when its first column
 * is "Hindi" and another column is "Meaning" or "English". "Pronunciation" or "Roman" is optional.
 * Tutors just write a table, there is nothing else to fill in.
 */
export function parseVocab(markdown: string | null | undefined): VocabItem[] {
  if (!markdown) return [];
  const lines = markdown.split(/\r?\n/);
  const out: VocabItem[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith("|")) continue;
    // collect one table
    const start = i;
    while (i < lines.length && lines[i].trim().startsWith("|")) i++;
    const table = lines.slice(start, i);
    const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map(clean);
    const head = cells(table[0]).map((c) => c.toLowerCase());
    const h = head.indexOf("hindi");
    const m = head.findIndex((c) => c === "meaning" || c === "english");
    const r = head.findIndex((c) => c === "pronunciation" || c === "roman" || c === "transliteration");
    if (h !== 0 || m < 0) continue;
    for (const row of table.slice(1)) {
      if (/^\|?\s*:?-{2,}/.test(row.trim())) continue;
      const c = cells(row);
      const hindi = c[h];
      const english = c[m];
      if (!hindi || !english || !isDevanagari(hindi)) continue;
      const key = `${hindi}|${english}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ hindi, roman: r >= 0 ? (c[r] ?? "") : "", english });
    }
  }
  return out;
}

const csvCell = (v: string) => {
  // Neutralise spreadsheet formulas, then quote.
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** Plain CSV with a header row, opens in Excel and Google Sheets. A byte-order mark keeps Devanagari intact. */
export function vocabToCsv(items: VocabItem[]): string {
  const rows = [["Hindi", "Pronunciation", "Meaning"], ...items.map((v) => [v.hindi, v.roman, v.english])];
  return "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/**
 * Anki's text import: tab separated, front = Hindi, back = pronunciation and meaning.
 * The header lines tell Anki the separator and that there is no HTML.
 */
export function vocabToAnki(items: VocabItem[], deck: string): string {
  const clean1 = (s: string) => s.replace(/[\t\r\n]+/g, " ").trim();
  const head = ["#separator:tab", "#html:false", `#deck:${clean1(deck)}`, "#notetype:Basic"];
  const rows = items.map((v) => `${clean1(v.hindi)}\t${clean1([v.roman && `(${v.roman})`, v.english].filter(Boolean).join(" "))}`);
  return "\uFEFF" + [...head, ...rows].join("\n") + "\n";
}
