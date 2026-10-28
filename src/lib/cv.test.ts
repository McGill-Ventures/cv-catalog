import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "@cantoo/pdf-lib";
import { validateCv } from "./cv.ts";

async function pdf(pages: number) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage();
  return doc.save();
}

test("validateCv accepts a 1 or 2 page PDF", async () => {
  assert.equal(await validateCv(await pdf(1)), null);
  assert.equal(await validateCv(await pdf(2)), null);
});

test("validateCv rejects long, non-PDF, broken and oversized files", async () => {
  assert.equal(await validateCv(await pdf(3)), "CV must be 2 pages or less.");
  assert.equal(await validateCv(new TextEncoder().encode("hello")), "CV must be a PDF.");
  assert.match((await validateCv(new TextEncoder().encode("%PDF-garbage")))!, /could not be read/);
  assert.equal(await validateCv(new Uint8Array(5 * 1024 * 1024 + 1)), "CV must be 5 MB or less.");
});
