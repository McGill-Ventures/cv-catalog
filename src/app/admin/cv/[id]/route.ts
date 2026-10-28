import { requireAdmin } from "@/lib/auth";
import { CV_BUCKET, cvPath } from "@/lib/rules";
import { createAdminClient } from "@/lib/supabase/server";
import { UUID } from "../../uuid";

export async function GET(_request: Request, ctx: RouteContext<"/admin/cv/[id]">) {
  await requireAdmin();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return new Response("CV not found.", { status: 404 });
  const { data, error } = await createAdminClient().storage.from(CV_BUCKET).createSignedUrl(cvPath(id), 60);
  if (error) return new Response("CV not found.", { status: 404 });
  return Response.redirect(data.signedUrl, 303);
}
