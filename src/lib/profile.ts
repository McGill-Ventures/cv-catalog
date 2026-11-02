import { GRAD_YEAR_MAX, GRAD_YEAR_MIN, MAJOR_MAX, NAME_MAX, TRACKS, type Track } from "./rules.ts";

export type ProfileInput = { name: string; major: string; gradYear: number; tracks: string[]; consent: boolean };
export type ProfileField = "name" | "major" | "gradYear" | "tracks" | "cv" | "consent" | "form";
export type FieldErrors = Partial<Record<ProfileField, string>>;
export type CleanProfile = { name: string; major: string; grad_year: number; tracks: Track[] };

export function validateProfile(
  input: ProfileInput,
): { ok: true; data: CleanProfile } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const major = typeof input.major === "string" ? input.major.trim() : "";
  const year = input.gradYear;
  const raw = Array.isArray(input.tracks) ? input.tracks : [];
  const tracks = TRACKS.filter((t) => raw.includes(t));

  if (!name) errors.name = "Enter your name.";
  else if (name.length > NAME_MAX) errors.name = `Name must be ${NAME_MAX} characters or less.`;
  if (!major) errors.major = "Enter your major.";
  else if (major.length > MAJOR_MAX) errors.major = `Major must be ${MAJOR_MAX} characters or less.`;
  if (!Number.isInteger(year) || year < GRAD_YEAR_MIN || year > GRAD_YEAR_MAX)
    errors.gradYear = "Pick your graduation year.";
  if (tracks.length === 0 || raw.some((t) => !(TRACKS as readonly unknown[]).includes(t)))
    errors.tracks = "Pick at least one track.";
  if (input.consent !== true) errors.consent = "Consent is required.";

  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, data: { name, major, grad_year: year, tracks } };
}
