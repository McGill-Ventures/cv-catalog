"use client";

import { useRef, useState, useTransition } from "react";
import type { FieldErrors } from "@/lib/profile";
import { BIO_MAX, CV_BUCKET, CV_MAX_BYTES, NAME_MAX, TRACKS, pendingCvPath } from "@/lib/rules";
import { createClient } from "@/lib/supabase/client";
import { deleteProfile, saveProfile } from "./actions";

type Profile = { name: string; bio: string; tracks: string[] } | null;

export function ProfileForm({ userId, profile }: { userId: string; profile: Profile }) {
  const [name, setName] = useState(profile?.name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [tracks, setTracks] = useState<string[]>(profile?.tracks ?? []);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const hasCv = profile !== null;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(false);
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
      if (result.ok) {
        setSaved(true);
        if (fileRef.current) fileRef.current.value = "";
      }
    });
  }

  function remove() {
    if (!confirm("Delete your profile and CV?")) return;
    setSaved(false);
    startTransition(async () => {
      const result = await deleteProfile();
      setErrors(result.errors ?? {});
      if (!result.ok) return;
      setName("");
      setBio("");
      setTracks([]);
      setConsent(false);
      if (fileRef.current) fileRef.current.value = "";
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={NAME_MAX}
          autoComplete="name"
          className="border px-3 py-2"
        />
        {errors.name && <p role="alert">{errors.name}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          required
          maxLength={BIO_MAX}
          rows={4}
          className="border px-3 py-2"
        />
        <p aria-live="polite" className="text-right">
          {bio.length}/{BIO_MAX}
        </p>
        {errors.bio && <p role="alert">{errors.bio}</p>}
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend>Tracks</legend>
        {TRACKS.map((track) => (
          <label key={track} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={tracks.includes(track)}
              onChange={(e) =>
                setTracks(e.target.checked ? [...tracks, track] : tracks.filter((t) => t !== track))
              }
            />
            {track}
          </label>
        ))}
        {errors.tracks && <p role="alert">{errors.tracks}</p>}
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor="cv">CV</label>
        <input id="cv" ref={fileRef} type="file" accept="application/pdf" required={!hasCv} />
        {errors.cv && <p role="alert">{errors.cv}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
          I agree that McGill Ventures shares my CV with recruiters.
        </label>
        {errors.consent && <p role="alert">{errors.consent}</p>}
      </div>

      {errors.form && <p role="alert">{errors.form}</p>}
      {saved && <p role="status">Saved.</p>}

      <div className="flex gap-4">
        <button type="submit" disabled={pending} className="border bg-black px-3 py-2 text-white disabled:opacity-50">
          Save
        </button>
        {hasCv && (
          <button type="button" onClick={remove} disabled={pending} className="border px-3 py-2 disabled:opacity-50">
            Delete profile
          </button>
        )}
      </div>
    </form>
  );
}
