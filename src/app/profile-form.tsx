"use client";

import { useRef, useState, useTransition } from "react";
import { ui } from "@/components/ui";
import type { FieldErrors } from "@/lib/profile";
import { BIO_MAX, CV_BUCKET, CV_MAX_BYTES, NAME_MAX, TRACKS, pendingCvPath } from "@/lib/rules";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "./member";
import { saveProfile } from "./actions";

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className={ui.error}>
      {message}
    </p>
  ) : null;
}

export function ProfileForm({
  userId,
  profile,
  onDone,
}: {
  userId: string;
  profile: Profile | null;
  onDone?: () => void;
}) {
  const [name, setName] = useState(profile?.name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [tracks, setTracks] = useState<string[]>(profile?.tracks ?? []);
  const [consent, setConsent] = useState(false);
  const [fileName, setFileName] = useState<string>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const hasCv = profile !== null;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const file = fileRef.current?.files?.[0];
      if (file) {
        if (file.type !== "application/pdf") return setErrors({ cv: "CV must be a PDF." });
        if (file.size > CV_MAX_BYTES) return setErrors({ cv: "CV must be 5 MB or less." });
        const { error } = await createClient()
          .storage.from(CV_BUCKET)
          .upload(pendingCvPath(userId), file, { upsert: true, contentType: "application/pdf" });
        if (error) return setErrors({ cv: "Upload failed. Try again." });
      }
      const result = await saveProfile({ name, bio, tracks, consent, newCv: Boolean(file) });
      setErrors(result.errors ?? {});
      if (result.ok) onDone?.();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-8">
      <h1 className="font-display text-4xl leading-tight">{hasCv ? "Edit profile" : "Your profile"}</h1>

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className={ui.label}>
          Name
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={NAME_MAX}
          autoComplete="name"
          className={ui.input}
        />
        <FieldError message={errors.name} />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <label htmlFor="bio" className={ui.label}>
            Bio
          </label>
          <span aria-live="polite" className="text-sm text-purple-900/60 tabular-nums">
            {bio.length}/{BIO_MAX}
          </span>
        </div>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          required
          maxLength={BIO_MAX}
          rows={4}
          className={`${ui.input} resize-y`}
        />
        <FieldError message={errors.bio} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className={`${ui.label} mb-2`}>Tracks</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {TRACKS.map((track) => (
            <label
              key={track}
              className="flex cursor-pointer items-center gap-3 rounded-md border border-purple-200 px-4 py-3 transition-colors hover:border-purple-400 has-checked:border-purple-600 has-checked:bg-purple-50"
            >
              <input
                type="checkbox"
                checked={tracks.includes(track)}
                onChange={(e) =>
                  setTracks(e.target.checked ? [...tracks, track] : tracks.filter((t) => t !== track))
                }
                className="size-4 accent-purple-700"
              />
              {track}
            </label>
          ))}
        </div>
        <FieldError message={errors.tracks} />
      </fieldset>

      <div className="flex flex-col gap-2">
        <span className={ui.label}>CV</span>
        <label
          htmlFor="cv"
          className="flex cursor-pointer items-center justify-between gap-4 rounded-md border border-dashed border-purple-300 px-4 py-5 transition-colors hover:border-purple-600 hover:bg-purple-50 has-focus-visible:border-purple-600 has-focus-visible:ring-4 has-focus-visible:ring-purple-600/15"
        >
          <span className="truncate">{fileName ?? (hasCv ? "Current CV" : "No file chosen")}</span>
          <span className="shrink-0 font-heading text-sm text-purple-700">
            {fileName ? "Change" : hasCv ? "Replace PDF" : "Choose PDF"}
          </span>
          <input
            id="cv"
            ref={fileRef}
            type="file"
            accept="application/pdf"
            required={!hasCv}
            onChange={(e) => setFileName(e.target.files?.[0]?.name)}
            className="sr-only"
          />
        </label>
        <FieldError message={errors.cv} />
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            className="mt-1 size-4 shrink-0 accent-purple-700"
          />
          I agree that McGill Ventures shares my CV with recruiters.
        </label>
        <FieldError message={errors.consent} />
      </div>

      <FieldError message={errors.form} />

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className={ui.primary}>
          {pending ? "Saving…" : "Save"}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} disabled={pending} className={ui.secondary}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
