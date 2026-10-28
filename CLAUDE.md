# CV Catalogue

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Product spec, data model, and tech stack: @README.md
README.md is the source of truth.
Update it in the same PR when scope, fields, or stack change.

## UI

- Minimal. Only labels, buttons, and errors. No taglines, intros, helper text, or subheadings unless asked.
- One job per page.
- Don't use cream or off-white backgrounds, italic accent words, numbered section labels, monospace labels, or pill-shaped buttons.
- Every input has a visible label. Errors appear next to the field.

## Engineering

- Students upload CVs from the browser straight to `cvs/pending/`. Vercel caps request bodies at 4.5 MB.
- Only server code writes to `profiles` and `cvs/profiles/`, after `validateCv` and field checks, using `createAdminClient()`.
- Save the catalogue to the `exports` bucket and return a signed URL. Never stream the PDF through the response.
- Every admin page, action, and route calls `requireAdmin()` itself.
- Never import `createAdminClient()` or `SUPABASE_SECRET_KEY` into client code.
- Deleting a profile deletes its CV files in the same request.
- Schema changes go in a new file in `supabase/migrations/`.
- Stdlib and platform features before new dependencies.
- Tests use `node:test`. Files they import use relative `.ts` imports, not `@/`.
- Bug fixes start by reproducing the bug in the browser.
- Never push to `main`. Open a pull request. Titles: `type(scope): summary`.
