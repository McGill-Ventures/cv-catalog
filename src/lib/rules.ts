export const TRACKS = ["VC/Finance", "Analytics/AI", "Engineering", "Product/Ops"] as const;
export type Track = (typeof TRACKS)[number];

export const NAME_MAX = 120;
export const BIO_MAX = 280;
export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_MAX_PAGES = 2;
export const CV_BUCKET = "cvs";
export const EXPORTS_BUCKET = "exports";

const MCGILL_DOMAINS = new Set(["mail.mcgill.ca", "mcgill.ca"]);

export function isMcgillEmail(email: string): boolean {
  const at = email.lastIndexOf("@");
  return at > 0 && MCGILL_DOMAINS.has(email.slice(at + 1).trim().toLowerCase());
}

export function isAdminEmail(email: string | undefined, adminEmails = process.env.ADMIN_EMAILS ?? ""): boolean {
  if (!email) return false;
  const admins = adminEmails.split(",").map((e) => e.trim().toLowerCase());
  return admins.includes(email.trim().toLowerCase());
}

export function cvPath(userId: string): string {
  return `profiles/${userId}.pdf`;
}

export function pendingCvPath(userId: string): string {
  return `pending/${userId}.pdf`;
}
