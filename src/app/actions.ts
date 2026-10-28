"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { validateCv } from "@/lib/cv";
import { type FieldErrors, type ProfileInput, validateProfile } from "@/lib/profile";
import { CV_BUCKET, cvPath, pendingCvPath } from "@/lib/rules";
import { createAdminClient } from "@/lib/supabase/server";

export type SaveResult = { ok?: boolean; errors?: FieldErrors };

export async function saveProfile(input: ProfileInput & { newCv: boolean }): Promise<SaveResult> {
  const user = await requireUser();
  const result = validateProfile(input);
  if (!result.ok) return { errors: result.errors };

  const storage = createAdminClient().storage.from(CV_BUCKET);
  if (input.newCv === true) {
    const pending = pendingCvPath(user.id);
    const { data: blob, error } = await storage.download(pending);
    if (error || !blob) return { errors: { cv: "Upload failed. Choose the file again." } };
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const invalid = await validateCv(bytes);
    if (invalid) {
      await storage.remove([pending]);
      return { errors: { cv: invalid } };
    }
    const { error: uploadError } = await storage.upload(cvPath(user.id), bytes, {
      upsert: true,
      contentType: "application/pdf",
    });
    if (uploadError) return { errors: { cv: "Could not save the CV. Try again." } };
    await storage.remove([pending]);
  } else {
    const { data: exists } = await storage.exists(cvPath(user.id));
    if (!exists) return { errors: { cv: "Upload your CV." } };
  }

  const profiles = createAdminClient().from("profiles");
  const { error } = await profiles.upsert({
    id: user.id,
    email: user.email,
    ...result.data,
    consent_at: new Date().toISOString(),
  });
  if (error) {
    // Never keep a CV without a consent record.
    const { data: row } = await profiles.select("id").eq("id", user.id).maybeSingle();
    if (!row) await storage.remove([cvPath(user.id)]);
    return { errors: { form: "Could not save. Try again." } };
  }

  revalidatePath("/");
  return { ok: true };
}

export async function deleteProfile(): Promise<SaveResult> {
  const user = await requireUser();
  const admin = createAdminClient();
  const { error: storageError } = await admin.storage.from(CV_BUCKET).remove([cvPath(user.id), pendingCvPath(user.id)]);
  const { error } = await admin.from("profiles").delete().eq("id", user.id);
  if (storageError || error) return { errors: { form: "Could not delete. Try again." } };
  revalidatePath("/");
  return { ok: true };
}
