export const TRACKS = ["VC/Finance", "Analytics/AI", "Engineering", "Product/Ops"] as const;
export type Track = (typeof TRACKS)[number];

export const NAME_MAX = 120;
export const MAJORS_MAX = 2;
export const GRAD_YEAR_MIN = 1950;
export const GRAD_YEAR_MAX = 2100;

export function gradYearOptions(now = new Date()): number[] {
  const year = now.getFullYear();
  return Array.from({ length: 8 }, (_, i) => year - 1 + i);
}
export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_MAX_PAGES = 2;
export const CV_BUCKET = "cvs";
export const EXPORTS_BUCKET = "exports";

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

export function studies(p: { majors: string[] | null; grad_year: number | null }): string {
  return [p.majors?.join(" & "), p.grad_year && `Class of ${p.grad_year}`].filter(Boolean).join(", ");
}
