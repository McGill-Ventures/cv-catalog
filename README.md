# CV Catalogue

McGill Ventures members upload their CV.
Admins export every CV as one PDF catalogue for VC firms and startups.

Status: spec only, code not scaffolded yet.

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

### Out of scope for the MVP

- Recruiter browse view behind a password.
- Students outside McGill Ventures.
- Paid submissions.
- Member matching.

### Open questions

- Member check: any McGill email can sign in today. Admins delete non-members by hand until a member list exists.
- External students and catalogue format: Iuliana to confirm with Gael.
- Domain: proposed `cv.mcgillvc.ca`.
- Delivery date: rough estimate 2 to 3 weeks, Thai and Michael to confirm.

The MVP is done when an admin exports one PDF holding every member who submitted.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js App Router, TypeScript | Same as mcgillvc.ca |
| Styling | Tailwind CSS 4 | Same as mcgillvc.ca |
| Database | Supabase Postgres | Already used by the website's funding tool |
| Auth | Supabase Auth, email magic link | No passwords to manage |
| File storage | Supabase Storage, private bucket | Same service as the database |
| PDF merge | `pdf-lib` | Pure JavaScript, runs in a Vercel function |
| Hosting | Vercel, McGill VC team account (Pro) | Same as mcgillvc.ca |
| Runtime | Node 24, pnpm | Same as mcgillvc.ca |
| Tests | `node:test` | No test framework to install |

### Data

Table `profiles`:

| Column | Type |
|---|---|
| `id` | `uuid`, primary key, equals the auth user id |
| `email` | `text` |
| `name` | `text` |
| `bio` | `text`, max 280 characters |
| `tracks` | `text[]`, at least one |
| `cv_path` | `text` |
| `consent_at` | `timestamptz`, not null |
| `created_at` | `timestamptz` |
| `updated_at` | `timestamptz` |

Row level security lets a student read and write only their own row.
Admin routes use the service role key on the server.

Storage bucket `cvs`, private:

- `profiles/{user_id}.pdf` for CVs.
- `exports/{timestamp}.pdf` for catalogues.

### Environment variables

| Name | Where |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project settings, server only |
| `ADMIN_EMAILS` | Comma-separated admin emails |

Supabase's built-in email sender is rate limited.
Set a custom SMTP sender in Supabase Auth before launch.

## Development

```bash
corepack enable
pnpm install
pnpm dev
```

```bash
pnpm lint
pnpm test
pnpm build
```
