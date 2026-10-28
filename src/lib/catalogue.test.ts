import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "@cantoo/pdf-lib";
import {
  buildCatalogue,
  byLastName,
  indexLines,
  layout,
  paginate,
  sanitize,
  wrapText,
  type CatalogueProfile,
  type IndexLine,
} from "./catalogue.ts";

const profile = (id: string, name: string, tracks: string[], bio = "Bio."): CatalogueProfile => ({
  id,
  name,
  email: `${id}@mail.mcgill.ca`,
  bio,
  tracks,
});

test("byLastName sorts by last word, case-insensitive, then full name", () => {
  const names = ["alan Turing", "Grace hopper", "Ada Lovelace", "Zoe Hopper", "Trần Văn An", "Émile Zola"];
  assert.deepEqual(
    names.map((name) => ({ name })).sort(byLastName).map((p) => p.name),
    ["Trần Văn An", "Grace hopper", "Zoe Hopper", "Ada Lovelace", "alan Turing", "Émile Zola"],
  );
});

test("indexLines lists a multi-track student under each track in TRACKS order", () => {
  const sorted = [profile("a", "Ada Lovelace", ["Engineering", "VC/Finance"]), profile("b", "Alan Turing", ["Engineering"])];
  assert.deepEqual(indexLines(sorted), [
    { kind: "track", track: "VC/Finance" },
    { kind: "entry", id: "a", name: "Ada Lovelace" },
    { kind: "gap" },
    { kind: "track", track: "Engineering" },
    { kind: "entry", id: "a", name: "Ada Lovelace" },
    { kind: "entry", id: "b", name: "Alan Turing" },
  ]);
});

test("paginate keeps track headings off the last line and gaps off the first line", () => {
  const entry = (id: string): IndexLine => ({ kind: "entry", id, name: id });
  const lines: IndexLine[] = [
    { kind: "track", track: "A" },
    entry("1"),
    entry("2"),
    { kind: "gap" },
    { kind: "track", track: "B" },
    entry("3"),
  ];
  assert.deepEqual(paginate(lines, 5), [lines.slice(0, 4), lines.slice(4)]);
  assert.deepEqual(paginate(lines, 3), [lines.slice(0, 3), lines.slice(4)]);
});

test("layout puts each student once in the body and accounts for a multi-page index and CVs", () => {
  const profiles = Array.from({ length: 30 }, (_, i) =>
    profile(`p${i}`, `Student ${String(i).padStart(2, "0")}`, ["VC/Finance", "Analytics/AI", "Engineering", "Product/Ops"]),
  );
  const counts = new Map(profiles.map((p, i) => [p.id, i % 2 ? 2 : 1]));
  const { body, indexPages, startPage, totalPages } = layout([...profiles].reverse(), counts);

  assert.deepEqual(body.map((p) => p.id), profiles.map((p) => p.id));
  assert.ok(indexPages.length > 1);
  assert.equal(indexPages.flat().filter((l) => l.kind === "entry").length, 120);
  assert.equal(startPage.get("p0"), 2 + indexPages.length);
  assert.equal(startPage.get("p1"), 2 + indexPages.length + 2);
  assert.equal(startPage.get("p2"), 2 + indexPages.length + 2 + 3);
  assert.equal(totalPages, 1 + indexPages.length + 30 + 45);
});

test("sanitize keeps supported glyphs, strips unsupported accents, replaces the rest", () => {
  const ascii = (cp: number) => cp < 128;
  assert.equal(sanitize("Trần\tNguyễn 🚀\r\nok", ascii), "Tran Nguyen ? \nok");
  assert.equal(sanitize("é", () => true), "é");
});

test("wrapText wraps at the width, breaks long words, keeps line breaks", () => {
  const len = (s: string) => s.length;
  assert.deepEqual(wrapText("aa bb cc", 5, len), ["aa bb", "cc"]);
  assert.deepEqual(wrapText("abcdefgh x", 3, len), ["abc", "def", "gh", "x"]);
  assert.deepEqual(wrapText("one\ntwo", 10, len), ["one", "two"]);
});

async function cv(pages: number) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage();
  return doc.save();
}

test("buildCatalogue builds the cover, index, profiles and CV pages", async () => {
  const profiles = [
    profile("a", "Trần Thị Mai", ["Engineering", "Product/Ops"], "Señora née Müller 🚀 ".repeat(14)),
    profile("b", "José Núñez", ["VC/Finance"], `${"x".repeat(200)}\nsecond line`),
    profile("c", "Zoë Ångström", ["Analytics/AI"]),
  ];
  const cvs = new Map([
    ["a", await cv(1)],
    ["b", await cv(2)],
    ["c", await cv(1)],
  ]);
  const pdf = await PDFDocument.load(await buildCatalogue(profiles, cvs));
  assert.equal(pdf.getPageCount(), 1 + 1 + 3 + 4);
});

test("buildCatalogue rejects an empty catalogue and a missing CV", async () => {
  await assert.rejects(buildCatalogue([], new Map()), /No profiles/);
  await assert.rejects(buildCatalogue([profile("a", "Ada Lovelace", ["Engineering"])], new Map()), /CV missing/);
});
