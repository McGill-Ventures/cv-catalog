"use client";

import { useState, useTransition } from "react";
import { FileIcon } from "@/components/icons";
import { ui } from "@/components/ui";
import { studies } from "@/lib/rules";
import { deleteProfile } from "./actions";
import { ProfileForm } from "./profile-form";

export type Profile = {
  name: string;
  majors: string[] | null;
  gradYear: number | null;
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
          <h1 className={`${ui.title} break-words`}>{profile.name}</h1>
          <button type="button" onClick={() => setEditing(true)} className={`${ui.secondarySmall} mt-1 shrink-0`}>
            Edit
          </button>
        </div>
        {studies({ majors: profile.majors, grad_year: profile.gradYear }) && (
          <p className="-mt-1 text-[15px] text-slate-600">
            {studies({ majors: profile.majors, grad_year: profile.gradYear })}
          </p>
        )}
        <ul className="flex flex-wrap gap-1.5">
          {profile.tracks.map((track) => (
            <li key={track} className={ui.tag}>
              {track}
            </li>
          ))}
        </ul>
      </div>

      {profile.cvUrl && (
        <a
          href={profile.cvUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <FileIcon className="size-5" />
          </span>
          <span className="flex-1 text-[15px] font-semibold">CV</span>
          <span className={`${ui.secondarySmall} pointer-events-none group-hover:border-slate-400`}>Open</span>
        </a>
      )}

      <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-5 text-sm">
        <span className="text-slate-500">Updated {profile.updated}</span>
        <button type="button" onClick={remove} disabled={pending} className={ui.danger}>
          Delete profile
        </button>
      </div>
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
    </article>
  );
}
