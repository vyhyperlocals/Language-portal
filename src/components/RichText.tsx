import type { ReactNode } from "react";

/**
 * A small, safe renderer for lesson text. It understands only what lessons need:
 * headings (#, ##, ###), paragraphs, bullet and numbered lists, tables, callouts (lines starting with ">")
 * and **bold** / *italic*. It never renders raw HTML, so authors cannot inject markup.
 */

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(pattern)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    const token = m[0];
    if (token.startsWith("**")) out.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    else out.push(<em key={key++}>{token.slice(1, -1)}</em>);
    last = i + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const isTableLine = (l: string) => l.trim().startsWith("|");
const splitRow = (l: string) =>
  l
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
const isSeparator = (l: string) => /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l.trim());

export function RichText({ text, size = "lg" }: { text: string; size?: "lg" | "base" }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      i++;
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const cls =
        level === 1
          ? "mt-2 font-display text-2xl font-bold text-navy-900"
          : level === 2
            ? "mt-8 font-display text-xl font-bold text-navy-900 first:mt-0"
            : "mt-6 text-base font-semibold text-stone-900";
      blocks.push(
        level === 3 ? (
          <h3 key={key++} className={cls}>{inline(heading[2])}</h3>
        ) : (
          <h2 key={key++} className={cls}>{inline(heading[2])}</h2>
        ),
      );
      i++;
      continue;
    }

    if (isTableLine(line)) {
      const rows: string[][] = [];
      while (i < lines.length && isTableLine(lines[i])) {
        if (!isSeparator(lines[i])) rows.push(splitRow(lines[i]));
        i++;
      }
      const [head, ...body] = rows;
      blocks.push(
        <div key={key++} className="mt-4 overflow-x-auto rounded-xl border border-stone-200 bg-white" role="region" aria-label="Table" tabIndex={0}>
          <table className="min-w-full divide-y divide-stone-200 text-left text-base">
            <thead className="bg-orange-50">
              <tr>
                {head.map((c, ci) => (
                  <th key={ci} scope="col" className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-orange-800">
                    {inline(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {body.map((r, ri) => (
                <tr key={ri} className="align-top">
                  {r.map((c, ci) => (
                    <td key={ci} className={`px-4 py-2.5 ${ci === 0 ? "font-medium text-stone-900" : "text-stone-700"}`}>
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <aside key={key++} className="mt-4 whitespace-pre-line rounded-r-xl border-l-4 border-orange-400 bg-orange-50 px-5 py-4 text-stone-800">
          {inline(quote.join("\n"))}
        </aside>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={key++} className="mt-3 list-disc space-y-1.5 pl-6 marker:text-orange-600">
          {items.map((t, n) => <li key={n}>{inline(t)}</li>)}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={key++} className="mt-3 list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-orange-700">
          {items.map((t, n) => <li key={n}>{inline(t)}</li>)}
        </ol>,
      );
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !isTableLine(lines[i]) &&
      !lines[i].startsWith(">") &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      para.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={key++} className="mt-3 whitespace-pre-line">
        {inline(para.join("\n"))}
      </p>,
    );
  }

  return <div className={`hindi text-stone-800 ${size === "lg" ? "text-lg leading-8" : "text-base leading-7"}`}>{blocks}</div>;
}
