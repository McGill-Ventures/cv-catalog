"use client";

import { useState, useTransition } from "react";
import { ui } from "@/components/ui";
import { deleteProfile } from "./actions";
import { ProfileForm } from "./profile-form";

export type Profile = {
  name: string;
  bio: string;
  tracks: string[];
  cvUrl: string | null;
  updated: string;
};

export function Member({ userId, profile }: { userId: string; profile: Profile | null }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  if (!profile || editing) {
    return (
      <ProfileForm
        userId={userId}
        profile={profile}
        onDone={profile ? () => setEditing(false) : undefined}
      />
    );
  }

  function remove() {
    if (!confirm("Delete your profile and CV?")) return;
    startTransition(async () => {
      const result = await deleteProfile();
      setError(result.errors?.form);
    });
  }

  return (
    <article className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-display text-4xl leading-tight break-words">{profile.name}</h1>
          <button type="button" onClick={() => setEditing(true)} className={`${ui.secondarySmall} mt-1.5 shrink-0`}>
            Edit
          </button>
        </div>
        <ul className="flex flex-wrap gap-2">
          {profile.tracks.map((track) => (
            <li key={track} className={ui.tag}>
              {track}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-lg leading-relaxed whitespace-pre-line text-purple-950/85">{profile.bio}</p>

      {profile.cvUrl && (
        <a
          href={profile.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 rounded-md border border-purple-200 p-4 transition-colors hover:border-purple-600 hover:bg-purple-50"
        >
          <span className="flex h-14 w-11 shrink-0 items-center justify-center rounded border border-purple-200 bg-white font-heading text-[11px] tracking-wide text-purple-700">
            PDF
          </span>
          <span className="flex-1 font-heading">CV</span>
          <span className="font-heading text-sm text-purple-700 group-hover:text-purple-900">Open</span>
        </a>
      )}

      <div className="border-t border-purple-100 pt-6">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-purple-900/60">Updated {profile.updated}</span>
          <button type="button" onClick={remove} disabled={pending} className={ui.danger}>
            Delete profile
          </button>
        </div>
        {error && (
          <p role="alert" className={`${ui.error} mt-2`}>
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
