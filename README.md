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
| Student | Current McGill Ventures member | Signs in with Google |
| Admin | Internal team | Signs in the same way, email listed in `ADMIN_EMAILS` |
| Recruiter | VC firm or startup | No login in the MVP, receives the exported PDF |

### Student flow

1. Sign in with Google.
2. Fill the form and submit.
3. Come back anytime to update or delete the profile.

| Field | Rule |
|---|---|
| Name | Required |
| Major | Required, one or two from the list of McGill fields of study |
| Graduation year | Required, picked from a list |
| Interests | One or more of VC/Finance, Analytics/AI, Engineering, Product/Ops |
| CV | Required, PDF, max 5 MB, max 2 pages |
| Consent | Required checkbox: "I agree that McGill Ventures shares my profile and CV with recruiters, some of whom pay the club for access." with a link to the privacy policy |

Email comes from the Google account.
Anyone with a Google account can sign in. Admins delete non-members before each export.

Picking a CV runs a formatting and ATS check in the browser and shows a score out of 100 with fixes.
The score is advice only: it never blocks saving, is never stored, and admins never see it.
Each fix has a prompt to paste into an AI assistant with the CV attached.
The checker comes from Max's [cv-check](https://github.com/mlcrf/cv-check), used with permission, minus its AI-style writing check.

### Admin flow

1. Sign in.
2. See every profile in one table: name, email, major, graduation year, interests, last updated.
   Filter by interests, majors, and graduation years, picking several of each, or search by name.
   Picks within one filter match any of them, and the filters combine.
   Sort by graduation year.
3. Open any CV or delete any profile.
4. Export the profiles on screen as one PDF: everyone, or only those matching the filters.

### Catalogue PDF

1. Cover: McGill Ventures logo, "CV Catalogue", export date.
2. Index grouped by interest, each name with its page number.
   A student with several interests appears under each.
   Exporting with an interest filter lists only those interests.
3. Body sorted by last name: each student's CV, with no extra page before it.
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
- Copy says "shared with recruiters" and states that some firms pay the club for the catalogue.
- Privacy policy: https://www.mcgillvc.ca/cv-catalogue/privacy.
- An exported PDF already sent to a recruiter cannot be recalled.
- Each export deletes exports older than its 10 minute download link.

### Out of scope for the MVP

- Recruiter browse view behind a password.
- Students outside McGill Ventures.
- Paid submissions.
- Member matching.

### Open questions

- Member check: any Google account can sign in. Admins delete non-members by hand until a member list exists.
- External students and catalogue format: Iuliana to confirm with Gael.
- Domain: proposed `cv.mcgillvc.ca`.
- Delivery date: rough estimate 2 to 3 weeks, Thai and Michael to confirm.

The MVP is done when an admin exports one PDF holding every member who submitted.

## Tech stack

Versions checked on 2026-11-28.

| Layer | Choice | Version | Why |
|---|---|---|---|
| Runtime | Node.js LTS | 24.x | Newest major Vercel runs |
| Package manager | pnpm | 12.16.1 | Latest, supported by Vercel |
| Framework | Next.js App Router | 16.4.5 | Lowest release with no known advisories |
| UI library | React | 19.3.1 | Latest |
| Language | TypeScript | 6.0.3 | Newest that `typescript-eslint` supports |
| Lint | ESLint, `eslint-config-next` | 9.39.5, 16.4.5 | Newest that the React and import plugins support |
| Styling | Tailwind CSS | 4.3.3 | Latest |
| Database, auth, storage | `@supabase/supabase-js`, `@supabase/ssr` | 2.118.0, 0.12.7 | Latest |
| Local backend | Supabase CLI on OrbStack | 2.122.0 | Latest, lighter than Docker Desktop on macOS |
| Sign-in | Google, through Supabase Auth | | No email sender or domain setup needed |
| PDF merge | `@cantoo/pdf-lib` | 2.11.1 | Maintained fork of `pdf-lib`, which stopped in 2022 |
| CV check text extraction | `pdfjs-dist` | 6.5.438 | Same version as cv-check, reads fonts and positions |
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
| `majors` | `text[]`, one or two from `src/lib/majors.ts`, empty on profiles saved before majors existed |
| `grad_year` | `smallint`, empty on profiles saved before it existed |
| `tracks` | `text[]`, the interests, at least one of the four |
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

Schema, policies, and buckets live in `supabase/migrations/`.

### Environment variables

| Name | Where |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings, API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase project settings, API keys |
| `SUPABASE_SECRET_KEY` | Supabase project settings, API keys, server only |
| `ADMIN_EMAILS` | Comma-separated Google emails of admins |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Cloud OAuth client, read by the Supabase CLI only, not Vercel |

## Development

Needs Node 24, pnpm via corepack, the Supabase CLI, and OrbStack running.

```bash
corepack enable
pnpm install
supabase start
cp .env.example .env.local
```

Fill `.env.local` with the keys `supabase status` prints, the Google OAuth client, and your own Google email in `ADMIN_EMAILS`.
Run `supabase stop && supabase start` after changing the Google values.

```bash
pnpm seed
pnpm dev
```

`pnpm seed` adds sample students with CVs.
`pnpm majors` regenerates `src/lib/majors.ts` from McGill's undergraduate programs, as crawled by [Plan Your Degree](https://github.com/CBC-Mcgill/McGill-Plan-Your-Degree).
Run it when a new catalogue year comes out.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Pushes to `main` are blocked by a git hook that `pnpm install` turns on.
Open a pull request instead.

## Deploy

1. In Google Cloud, under the club account, create a Web OAuth client with these redirect URIs:
   `https://kdllyrqjqjyhayglqiru.supabase.co/auth/v1/callback` and `http://127.0.0.1:54321/auth/v1/callback`.
   Publish the consent screen so any Google account can sign in.
2. Run `supabase link` and `supabase db push`.
3. With the Google values in `.env.local`, run `supabase config push`.
   It applies `[remotes.production]` in `supabase/config.toml`, including the site URL.
4. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` and `ADMIN_EMAILS` in Vercel and deploy.
