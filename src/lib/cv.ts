import { PDFDocument } from "@cantoo/pdf-lib";
import { CV_MAX_BYTES, CV_MAX_PAGES } from "./rules.ts";

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d];

export async function validateCv(bytes: Uint8Array): Promise<string | null> {
  if (bytes.byteLength > CV_MAX_BYTES) return "CV must be 5 MB or less.";
  if (!PDF_MAGIC.every((b, i) => bytes[i] === b)) return "CV must be a PDF.";
  let pages: number;
  try {
    pages = (await PDFDocument.load(bytes)).getPageCount();
  } catch {
    return "CV could not be read. Export it again as a PDF without a password.";
  }
  if (pages > CV_MAX_PAGES) return "CV must be 2 pages or less.";
  return null;
}
