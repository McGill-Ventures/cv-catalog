import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@cantoo/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "@cantoo/pdf-lib";
import { TRACKS, studies } from "./rules.ts";

export type CatalogueProfile = {
  id: string;
  name: string;
  email: string;
  majors: string[] | null;
  grad_year: number | null;
  tracks: string[];
};

export type IndexLine =
  | { kind: "track"; track: string }
  | { kind: "entry"; id: string; name: string }
  | { kind: "gap" };

export const INDEX_LINES_PER_PAGE = 36;

const collator = new Intl.Collator("en", { sensitivity: "accent" });

export function lastName(name: string): string {
  return name.trim().split(/\s+/).at(-1) ?? "";
}

export function byLastName(a: { name: string }, b: { name: string }): number {
  return collator.compare(lastName(a.name), lastName(b.name)) || collator.compare(a.name, b.name);
}

export function orderedTracks(tracks: string[]): string[] {
  return TRACKS.filter((t) => tracks.includes(t));
}

export function indexLines(sorted: CatalogueProfile[]): IndexLine[] {
  const lines: IndexLine[] = [];
  for (const track of TRACKS) {
    const members = sorted.filter((p) => p.tracks.includes(track));
    if (!members.length) continue;
    if (lines.length) lines.push({ kind: "gap" });
    lines.push({ kind: "track", track });
    for (const p of members) lines.push({ kind: "entry", id: p.id, name: p.name });
  }
  return lines;
}

export function paginate(lines: IndexLine[], perPage = INDEX_LINES_PER_PAGE): IndexLine[][] {
  const pages: IndexLine[][] = [];
  let page: IndexLine[] = [];
  for (const line of lines) {
    // A track heading never sits alone at the bottom of a page.
    if (page.length >= perPage || (line.kind === "track" && page.length >= perPage - 1)) {
      pages.push(page);
      page = [];
    }
    if (line.kind === "gap" && !page.length) continue;
    page.push(line);
  }
  if (page.length) pages.push(page);
  return pages;
}

// Page numbers are 1-based. Page 1 is the cover, the index follows, then one profile page plus the CV per student.
export function layout(profiles: CatalogueProfile[], cvPageCounts: Map<string, number>) {
  const body = [...profiles].sort(byLastName);
  const indexPages = paginate(indexLines(body));
  const startPage = new Map<string, number>();
  let next = 2 + indexPages.length;
  for (const p of body) {
    startPage.set(p.id, next);
    next += 1 + (cvPageCounts.get(p.id) ?? 0);
  }
  return { body, indexPages, startPage, totalPages: next - 1 };
}

export function sanitize(text: string, has: (codePoint: number) => boolean): string {
  let out = "";
  for (const ch of text.normalize("NFC").replace(/[^\S\n]/g, " ")) {
    if (ch === "\n" || has(ch.codePointAt(0)!)) {
      out += ch;
      continue;
    }
    const base = ch.normalize("NFD").replace(/\p{M}/gu, "");
    out += base && [...base].every((c) => has(c.codePointAt(0)!)) ? base : "?";
  }
  return out;
}

export function wrapText(text: string, maxWidth: number, width: (s: string) => number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ").filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (width(candidate) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      if (width(word) <= maxWidth) {
        line = word;
        continue;
      }
      for (const ch of word) {
        if (line && width(line + ch) > maxWidth) {
          lines.push(line);
          line = "";
        }
        line += ch;
      }
    }
    lines.push(line);
  }
  return lines;
}

const PAGE: [number, number] = [612, 792];
const MARGIN = 72;
const BLACK = rgb(0, 0, 0);
const INDEX_LINE_HEIGHT = (PAGE[1] - 2 * MARGIN) / INDEX_LINES_PER_PAGE;

function fit(text: string, maxWidth: number, font: PDFFont, size: number): string {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  const chars = [...text];
  while (chars.length && font.widthOfTextAtSize(`${chars.join("")}…`, size) > maxWidth) chars.pop();
  return `${chars.join("")}…`;
}

export async function buildCatalogue(
  profiles: CatalogueProfile[],
  cvs: Map<string, Uint8Array>,
  date = new Date(),
): Promise<Uint8Array> {
  if (!profiles.length) throw new Error("No profiles to export.");

  const out = await PDFDocument.create();
  out.setTitle("McGill Ventures CV Catalogue");
  out.registerFontkit(fontkit);
  const [regular, bold] = await Promise.all([
    readFile(join(process.cwd(), "src/lib/fonts/Inter-Regular.ttf")),
    readFile(join(process.cwd(), "src/lib/fonts/Inter-Bold.ttf")),
  ]).then((files) => Promise.all(files.map((bytes) => out.embedFont(bytes, { subset: true }))));
  const charset = new Set(regular.getCharacterSet());
  const clean = (s: string) => sanitize(s, (cp) => charset.has(cp));

  const sources = new Map<string, PDFDocument>();
  for (const p of profiles) {
    const bytes = cvs.get(p.id);
    if (!bytes) throw new Error(`CV missing for ${p.name}.`);
    sources.set(p.id, await PDFDocument.load(bytes));
  }
  const { body, indexPages, startPage } = layout(
    profiles,
    new Map([...sources].map(([id, doc]) => [id, doc.getPageCount()])),
  );

  const draw = (page: PDFPage, text: string, x: number, y: number, size: number, font: PDFFont) =>
    page.drawText(text, { x, y, size, font, color: BLACK });
  const right = PAGE[0] - MARGIN;

  const cover = out.addPage(PAGE);
  draw(cover, "McGill Ventures", MARGIN, 520, 32, bold);
  draw(cover, "CV Catalogue", MARGIN, 480, 20, regular);
  const exported = date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "America/Toronto" });
  draw(cover, exported, MARGIN, 450, 12, regular);

  for (const lines of indexPages) {
    const page = out.addPage(PAGE);
    lines.forEach((line, i) => {
      const y = PAGE[1] - MARGIN - (i + 1) * INDEX_LINE_HEIGHT;
      if (line.kind === "track") draw(page, line.track, MARGIN, y, 12, bold);
      if (line.kind !== "entry") return;
      const number = String(startPage.get(line.id));
      draw(page, number, right - regular.widthOfTextAtSize(number, 11), y, 11, regular);
      draw(page, fit(clean(line.name), right - MARGIN - 48, regular, 11), MARGIN, y, 11, regular);
    });
  }

  const textWidth = right - MARGIN;
  for (const p of body) {
    const page = out.addPage(PAGE);
    let y = PAGE[1] - MARGIN;
    const block = (text: string, size: number, font: PDFFont, lineHeight: number, after: number) => {
      for (const line of wrapText(clean(text), textWidth, (s) => font.widthOfTextAtSize(s, size))) {
        y -= lineHeight;
        draw(page, line, MARGIN, y, size, font);
      }
      y -= after;
    };
    block(p.name, 22, bold, 28, 8);
    if (studies(p)) block(studies(p), 12, regular, 18, 4);
    block(orderedTracks(p.tracks).join(", "), 12, regular, 18, 16);
    block(p.email, 11, regular, 16, 0);

    const source = sources.get(p.id)!;
    for (const cvPage of await out.copyPages(source, source.getPageIndices())) out.addPage(cvPage);
  }

  return out.save();
}
