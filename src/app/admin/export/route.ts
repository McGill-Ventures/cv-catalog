import { requireAdmin } from "@/lib/auth";
import { buildCatalogue, type CatalogueProfile } from "@/lib/catalogue";
import { applyFilters, parseFilters } from "@/lib/filters";
import { CV_BUCKET, EXPORTS_BUCKET, cvPath } from "@/lib/rules";
import { createAdminClient } from "@/lib/supabase/server";

const LINK_SECONDS = 600;

// The form posts here with target="_blank", so the new tab follows the redirect to the PDF.
// It carries the admin table's filters, so only the profiles on screen are exported.
export async function POST(request: Request) {
  await requireAdmin();
  const form = await request.formData();
  const filters = parseFilters(Object.fromEntries([...form.keys()].map((k) => [k, form.getAll(k).map(String)])));
  const admin = createAdminClient();
  const { data, error } = await admin.from("profiles").select("id, name, email, majors, grad_year, tracks");
  if (error) throw error;
  const profiles = applyFilters(data as CatalogueProfile[], filters);
  if (!profiles.length) return new Response("No profiles to export.", { status: 400 });

  const cvs = new Map<string, Uint8Array>();
  // ponytail: all CVs download in parallel and sit in memory, batch them if the catalogue grows past a few hundred
  const missing = await Promise.all(
    profiles.map(async (p) => {
      const { data: file } = await admin.storage.from(CV_BUCKET).download(cvPath(p.id));
      if (!file) return p.name;
      cvs.set(p.id, new Uint8Array(await file.arrayBuffer()));
    }),
  );
  const names = missing.filter(Boolean);
  if (names.length) return new Response(`CV missing for ${names.join(", ")}.`, { status: 500 });

  const path = `${new Date().toISOString()}.pdf`;
  const exports = admin.storage.from(EXPORTS_BUCKET);
  const upload = await exports.upload(path, await buildCatalogue(profiles, cvs, filters.tracks), { contentType: "application/pdf" });
  if (upload.error) throw upload.error;
  const signed = await exports.createSignedUrl(path, LINK_SECONDS);
  if (signed.error) throw signed.error;

  // Keep exports only as long as their link lives, so deleted students drop out of storage.
  const { data: files } = await exports.list();
  const cutoff = Date.now() - LINK_SECONDS * 1000;
  const stale = (files ?? []).filter((f) => f.name !== path && f.created_at !== null && Date.parse(f.created_at) < cutoff).map((f) => f.name);
  if (stale.length) await exports.remove(stale);
  return Response.redirect(signed.data.signedUrl, 303);
}
