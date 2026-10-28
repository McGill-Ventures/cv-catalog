# CV Catalogue

McGill Ventures members upload their CV.
Admins export every CV as one PDF catalogue for VC firms and startups.

Status: MVP in progress.

## Product

### Problem

VC firms and startups ask McGill Ventures for talent.
Member CVs live nowhere in one place, so the team collects them by hand each time.

### Users

| User | Who | Access |
|---|---|---|
| Student | Current McGill Ventures member | Signs in with a McGill email link |
| Admin | Internal team | Signs in the same way, email listed in `ADMIN_EMAILS` |
| Recruiter | VC firm or startup | No login in the MVP, receives the exported PDF |

### Student flow

1. Enter a McGill email and receive a sign-in link.
2. Fill the form and submit.
3. Come back anytime to update or delete the profile.

| Field | Rule |
|---|---|
| Name | Required |
| Bio | Required, max 280 characters |
| Tracks | One or more of VC/Finance, Analytics/AI, Engineering, Product/Ops |
| CV | Required, PDF, max 5 MB, max 2 pages |
| Consent | Required checkbox: "I agree that McGill Ventures shares my CV with recruiters." |

Email comes from sign-in.
Allowed email domains: `mail.mcgill.ca`, `mcgill.ca`.

### Admin flow

1. Sign in.
2. See every profile in one table: name, email, tracks, last updated.
3. Open any CV or delete any profile.
4. Export the catalogue as one PDF.

### Catalogue PDF

1. Cover: McGill Ventures logo, "CV Catalogue", export date.
2. Index grouped by track, each name with its page number.
   A student with several tracks appears under each.
3. Body sorted by last name.
   Each student gets one profile page (name, tracks, bio, email), followed by their CV.
   Each student appears once in the body.

### Design

Minimal.
Only words that do a job: field labels, buttons, errors.
No taglines, intro paragraphs, helper text, or subheadings unless asked.
White background, black text, Inter, one accent colour from mcgillvc.ca.

### Privacy

- CVs live in a private storage bucket with no public URLs.
- Consent is stored with a timestamp. No consent, no submission.
- Deleting a profile removes the row and the CV file.
- Copy says "shared with recruiters", never "sold".
- An exported PDF already sent to a recruiter cannot be recalled.
- Each export deletes exports older than its 10 minute download link.

### Out of scope for the MVP

- Recruiter browse view behind a password.
- Students outside McGill Ventures.
- Paid submissions.
- Member matching.

### Open questions

- Member check: any McGill email can sign in. Admins delete non-members by hand until a member list exists.
- External students and catalogue format: Iuliana to confirm with Gael.
- Domain: proposed `cv.mcgillvc.ca`.
- Delivery date: rough estimate 2 to 3 weeks, Thai and Michael to confirm.

The MVP is done when an admin exports one PDF holding every member who submitted.

## Tech stack

Versions checked on 2026-10-28.

| Layer | Choice | Version | Why |
|---|---|---|---|
| Runtime | Node.js LTS | 24.x | Newest major Vercel runs |
| Package manager | pnpm | 12.16.1 | Latest, supported by Vercel |
| Framework | Next.js App Router | 16.4.3 | Latest |
| UI library | React | 19.3.1 | Latest |
| Language | TypeScript | 6.0.3 | Newest that `typescript-eslint` supports |
| Lint | ESLint, `eslint-config-next` | 9.39.5, 16.4.3 | Newest that the React and import plugins support |
| Styling | Tailwind CSS | 4.3.3 | Latest |
| Database, auth, storage | `@supabase/supabase-js`, `@supabase/ssr` | 2.118.0, 0.12.7 | Latest |
| Local backend | Supabase CLI on OrbStack | 2.122.0 | Latest, lighter than Docker Desktop on macOS |
| Sign-in email | Resend, as Supabase's custom SMTP sender | | Free up to 3,000 emails a month, Supabase's own sender is for testing only |
| PDF merge | `@cantoo/pdf-lib` | 2.11.1 | Maintained fork of `pdf-lib`, which stopped in 2022 |
| Hosting | Vercel, McGill VC team account (Pro) | | Same as mcgillvc.ca |
| Tests | `node:test` | Built in | Node 24 runs `.ts` tests directly |

Newer majors held back:

- Node 26 is out but Vercel only runs 24 and 22.
- TypeScript 7 breaks `typescript-eslint`, which supports below 6.1.
- ESLint 10 breaks `eslint-plugin-react` and `eslint-plugin-import`, which `eslint-config-next` pulls in.

### Data

Table `profiles`:

| Column | Type |
|---|---|
| `id` | `uuid`, primary key, equals the auth user id |
| `email` | `text`, from the session |
| `name` | `text`, max 120 characters |
| `bio` | `text`, max 280 characters |
| `tracks` | `text[]`, at least one, from the four tracks |
| `consent_at` | `timestamptz`, not null |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz`, set by a trigger |

Students can only read their own row.
Every write runs in server code that validates first, using the secret key.

Storage, both buckets private:

| Bucket | Path | Who writes |
|---|---|---|
| `cvs` | `pending/{user_id}.pdf` | Student, from the browser |
| `cvs` | `profiles/{user_id}.pdf` | Server, after checking the pending file |
| `exports` | `{timestamp}.pdf` | Server, on export |

A database hook rejects sign-ups from any email outside `mail.mcgill.ca` and `mcgill.ca`.

Schema, policies, buckets, and the hook live in `supabase/migrations/`.

### Environment variables

| Name | Where |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings, API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase project settings, API keys |
| `SUPABASE_SECRET_KEY` | Supabase project settings, API keys, server only |
| `ADMIN_EMAILS` | Comma-separated admin emails |

## Development

Needs Node 24, pnpm via corepack, the Supabase CLI, and OrbStack running.

```bash
corepack enable
pnpm install
supabase start
cp .env.example .env.local
```

Fill `.env.local` with the keys `supabase status` prints, and put your own McGill email in `ADMIN_EMAILS`.

```bash
pnpm seed
pnpm dev
```

`pnpm seed` adds sample students with CVs.
Sign-in links land in Mailpit at http://127.0.0.1:54324.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Pushes to `main` are blocked by a git hook that `pnpm install` turns on.
Open a pull request instead.

## Deploy

1. Create the Supabase project, then run `supabase link` and `supabase db push`.
2. In Supabase Authentication, set the site URL to the production domain.
3. Turn on the before-user-created hook and point it at `public.hook_mcgill_only`.
4. Paste `supabase/templates/magic_link.html` into both the Magic link and Confirm signup email templates.
5. Set the SMTP sender to Resend:

| Field | Value |
|---|---|
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | A Resend API key |
| Sender | `no-reply@mcgillvc.ca`, after verifying the domain in Resend |

6. In Authentication, Rate Limits, raise emails sent per hour to cover launch day, for example 200.
7. Add the four environment variables in Vercel and deploy.
