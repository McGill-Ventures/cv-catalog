# CV Catalogue

Product spec, data model, and tech stack: @README.md
README.md is the source of truth.
Update it in the same PR when scope, fields, or stack change.

## UI

- Minimal. Only labels, buttons, and errors. No taglines, intros, helper text, or subheadings unless asked.
- One job per page.
- Don't use cream or off-white backgrounds, italic accent words, numbered section labels, monospace labels, or pill-shaped buttons.
- Every input has a visible label. Errors appear next to the field.

## Engineering

- Upload CVs from the browser straight to Supabase Storage with a signed upload URL. Vercel caps request bodies at 4.5 MB.
- Generate the catalogue in a route handler, save it to `exports/`, and return a signed URL. Never stream the PDF through the response.
- Validate every CV on the server: PDF magic bytes, max 5 MB, max 2 pages.
- Every admin route checks the session email against `ADMIN_EMAILS` on the server.
- Never import `SUPABASE_SERVICE_ROLE_KEY` into client code.
- Deleting a profile deletes its CV file in the same request.
- Stdlib and platform features before new dependencies.
- Cover validation and catalogue ordering with `node:test`.
- Bug fixes start by reproducing the bug in the browser.
- Commit and PR titles: `type(scope): summary`.
