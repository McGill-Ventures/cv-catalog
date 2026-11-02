"use client";

import { ui } from "@/components/ui";
import { deleteProfile } from "./actions";

export function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <form action={deleteProfile}>
      <input type="hidden" name="id" value={id} />
      <button
        aria-label={`Delete ${name}`}
        className={ui.danger}
        onClick={(e) => {
          if (!confirm(`Delete ${name}? This removes the profile and the CV.`)) e.preventDefault();
        }}
      >
        Delete
      </button>
    </form>
  );
}
