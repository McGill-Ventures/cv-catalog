import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument, StandardFonts } from "@cantoo/pdf-lib";
import { checkCv } from "./index.ts";

const LINES = [
  ["Jane Doe", 18, true],
  ["jane.doe@mail.mcgill.ca | 514-555-0182 | linkedin.com/in/janedoe", 10, false],
  ["EXPERIENCE", 12, true],
  ["Analyst Intern, Acme Ventures, Jan 2025 - Apr 2025", 10, false],
  ["• Spearheaded a robust, seamless market map covering 120 startups across 6 sectors", 10, false],
  ["• Leveraged a meticulous screening process to cut review time by 40% for the team", 10, false],
  ["EDUCATION", 12, true],
  ["McGill University, BCom in Finance, Sep 2023 - May 2027", 10, false],
  ["SKILLS", 12, true],
  ["Excel, Python, SQL, financial modelling, market research, cap tables", 10, false],
] as const;

async function cv() {
  const doc = await PDFDocument.create();
  const [regular, bold] = [await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold)];
  const page = doc.addPage([612, 792]);
  let y = 740;
  for (const [text, size, isBold] of LINES) {
    page.drawText(text, { x: 60, y, size, font: isBold ? bold : regular });
    y -= size * 2;
  }
  return doc.save();
}

test("checkCv scores a text PDF and finds its sections", async () => {
  const result = await checkCv(await cv());
  assert.ok(result.score > 0 && result.score <= 100);
  assert.equal(result.pages, 1);
  const byId = new Map(result.checks.map((c) => [c.id, c]));
  assert.equal(byId.get("text")?.status, "pass");
  assert.equal(byId.get("sections")?.status, "pass");
});

test("checkCv has no AI-style check, even for AI-sounding bullets", async () => {
  const result = await checkCv(await cv());
  assert.equal(result.checks.find((c) => c.id === "ai"), undefined);
});

test("checkCv fails a PDF with no text", async () => {
  const doc = await PDFDocument.create();
  doc.addPage();
  const result = await checkCv(await doc.save());
  assert.equal(result.checks[0].id, "text");
  assert.equal(result.checks[0].status, "fail");
});
