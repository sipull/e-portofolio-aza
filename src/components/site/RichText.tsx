import { Fragment, type ReactNode } from "react";

/**
 * Renderer teks kaya sederhana (mirip Markdown) yang menghasilkan elemen React — tanpa HTML mentah,
 * sehingga aman dari XSS. Mendukung: judul (#), daftar (- / 1.), kutipan (>), tabel (| a | b |),
 * **tebal**, *miring*, dan [tautan](https://…).
 */

function safeHref(u: string): string | null {
  if (/^https?:\/\//i.test(u) || /^mailto:/i.test(u)) return u;
  if (u.startsWith("/api/media/")) return u;
  if (u.startsWith("/") && !u.startsWith("//")) return u;
  return null;
}

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const key = `i${i++}`;
    if (t.startsWith("**")) out.push(<strong key={key}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("[")) {
      const mm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(t);
      const href = mm ? safeHref(mm[2]) : null;
      if (mm && href) {
        const external = /^https?:/i.test(href);
        out.push(
          <a key={key} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {mm[1]}
          </a>,
        );
      } else out.push(t);
    } else out.push(<em key={key}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const isBullet = (l: string) => /^\s*[-*•]\s+/.test(l);
const isNumber = (l: string) => /^\s*\d+[.)]\s+/.test(l);
const isHeading = (l: string) => /^#{1,3}\s+/.test(l);
const isQuote = (l: string) => /^>\s?/.test(l);
const isTable = (l: string) => /^\s*\|/.test(l);
const startsBlock = (l: string) => isBullet(l) || isNumber(l) || isHeading(l) || isQuote(l) || isTable(l);

function cells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (isHeading(line)) {
      const level = /^(#{1,3})/.exec(line)![1].length;
      const content = inline(line.replace(/^#{1,3}\s+/, ""));
      blocks.push(level === 1 ? <h3 key={k++}>{content}</h3> : level === 2 ? <h4 key={k++}>{content}</h4> : <h5 key={k++}>{content}</h5>);
      i++;
    } else if (isBullet(line)) {
      const items: string[] = [];
      while (i < lines.length && isBullet(lines[i])) items.push(lines[i++].replace(/^\s*[-*•]\s+/, ""));
      blocks.push(<ul key={k++}>{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>);
    } else if (isNumber(line)) {
      const items: string[] = [];
      while (i < lines.length && isNumber(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""));
      blocks.push(<ol key={k++}>{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ol>);
    } else if (isQuote(line)) {
      const items: string[] = [];
      while (i < lines.length && isQuote(lines[i])) items.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(<blockquote key={k++}>{inline(items.join(" "))}</blockquote>);
    } else if (isTable(line)) {
      const rows: string[][] = [];
      while (i < lines.length && isTable(lines[i])) {
        const c = cells(lines[i++]);
        if (c.every((x) => /^:?-{2,}:?$/.test(x))) continue; // baris pemisah
        rows.push(c);
      }
      if (rows.length) {
        const [head, ...body] = rows;
        blocks.push(
          <div key={k++} className="overflow-x-auto">
            <table>
              <thead>
                <tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr>
              </thead>
              <tbody>
                {body.map((r, j) => (
                  <tr key={j}>{r.map((c, n) => <td key={n}>{inline(c)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
      }
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) para.push(lines[i++]);
      blocks.push(
        <p key={k++}>
          {para.map((t, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {inline(t)}
            </Fragment>
          ))}
        </p>,
      );
    }
  }
  return <div className={`prose-ep ${className}`}>{blocks}</div>;
}
