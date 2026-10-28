"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { CV_BUCKET, cvPath, pendingCvPath } from "@/lib/rules";
import { createAdminClient } from "@/lib/supabase/server";
import { UUID } from "./uuid";

export async function deleteProfile(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  if (!UUID.test(id)) throw new Error("Invalid profile id.");
  const admin = createAdminClient();
  // Files first: a failed delete leaves the row so the admin can retry, never an orphaned CV.
  const { error: storageError } = await admin.storage.from(CV_BUCKET).remove([cvPath(id), pendingCvPath(id)]);
  if (storageError) throw storageError;
  const { error } = await admin.from("profiles").delete().eq("id", id);
  if (error) throw error;
  refresh();
}
