import { BIO_MAX, NAME_MAX, TRACKS, type Track } from "./rules.ts";

export type ProfileInput = { name: string; bio: string; tracks: string[]; consent: boolean };
export type ProfileField = "name" | "bio" | "tracks" | "cv" | "consent" | "form";
export type FieldErrors = Partial<Record<ProfileField, string>>;
export type CleanProfile = { name: string; bio: string; tracks: Track[] };

export function validateProfile(
  input: ProfileInput,
): { ok: true; data: CleanProfile } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const bio = typeof input.bio === "string" ? input.bio.trim() : "";
  const raw = Array.isArray(input.tracks) ? input.tracks : [];
  const tracks = TRACKS.filter((t) => raw.includes(t));

  if (!name) errors.name = "Enter your name.";
  else if (name.length > NAME_MAX) errors.name = `Name must be ${NAME_MAX} characters or less.`;
  if (!bio) errors.bio = "Enter a bio.";
  else if (bio.length > BIO_MAX) errors.bio = `Bio must be ${BIO_MAX} characters or less.`;
  if (tracks.length === 0 || raw.some((t) => !(TRACKS as readonly unknown[]).includes(t)))
    errors.tracks = "Pick at least one track.";
  if (input.consent !== true) errors.consent = "Consent is required.";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { name, bio, tracks } };
}
