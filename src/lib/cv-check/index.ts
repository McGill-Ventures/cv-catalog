import { analyse } from "./checker.ts";
import { extractPdf } from "./extract.ts";

export async function checkCv(bytes: Uint8Array) {
  return analyse(await extractPdf(bytes));
}
