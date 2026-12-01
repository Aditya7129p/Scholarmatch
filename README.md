# ScholarMatch

A complete scholarship discovery platform built with **Next.js 15 App Router**, **Supabase PostgreSQL** and a private admin console. Students can discover central, state and CSR scholarships for both school and college, answer an admin-configurable quiz, get a category-aware document checklist, deadlines, detailed application steps and pre-check warnings — without creating an account.

## Features

### Student site
- `/` — hero, impact stats, how-it-works, live featured schemes and deadline notices.
- `/quiz` — admin-editable question flow (currently 5 questions). Answers and custom income are saved in `localStorage`; matching runs in the browser with weighted fit scores, reasons and eligibility gaps. Includes a **Type it yourself** income option.
- `/scholarships` — search/filter by provider type and school vs college level, deadline badges.
- `/scholarships/[id]` — award, criteria, important-date timeline (portal open, registration deadline, college submission deadline, payment month), category-aware document checklist saved in `localStorage`, detailed numbered application steps with per-step links, common mistakes, who cannot apply, warnings, reference links and scheme-specific alerts.
- `/updates` — site-wide live updates (deadline changes, portal glitches, Aadhaar seeding alerts) plus upcoming deadlines.
- `/about` — mission, how data is managed, and **Aditya Pandey** as developer.
- `/contact` — messages stored in Postgres and readable in the admin console.

### Admin console (`/admin-man`)
Hidden, `noindex`, disallowed in robots.txt. Login: `Aditya21057w` / `Angel21057w` (configurable in `.env.local`), HMAC-signed HTTP-only session cookie.
- **Overview** — totals by status, provider type and school/college level.
- **Scholarships** — create/edit/archive/delete every field, including:
  - eligibility criteria, course levels (Classes 1-12, UG, PG), categories, income ceiling, marks, states;
  - dates: portal open, registration deadline, college submission deadline, receiving month;
  - document checklist with **per-category visibility** (a caste certificate is only shown to SC/ST/OBC students);
  - detailed application steps with optional link and label per step;
  - warnings, common mistakes, who cannot apply, reference links and scheme-specific updates;
  - custom quiz rule mapping (JSON) for admin-added questions.
- **Quiz questions** — add/edit/reorder/enable-disable questions and options, including a type-yourself option.
- **Live updates** — publish/edit/archive site-wide notices.
- **Messages** — read, mark read and delete contact form submissions.

### Data and security
- 96 researched scholarships seeded: central government (NSP, PM-USP, pre/post-matric, minority, disability, NMMS, NTSE, INSPIRE, AICTE Pragati/Saksham, UGC, school schemes), schemes for every state and UT (including Arunachal Pradesh, Uttarakhand, Himachal Pradesh, the North-East, J&K, Ladakh, Chandigarh, Puducherry, Andaman & Nicobar and Daman & Diu), and CSR programmes (Reliance, HDFC Parivartan, SBI Asha, Tata Trusts, Tata Capital, Infosys STEM Stars/Fellowship, Azim Premji, Aditya Birla, Kotak, LOreal, Wipro, Tata AIA, ONGC, J.N. Tata Endowment).
- Supabase Postgres with RLS: anon key can only read active scholarships, active quiz questions and active updates, and can insert contact messages. Admin writes use the server-only Postgres connection.
- Quiz answers are held in browser state/localStorage; the public catalogue alone is fetched from Supabase.

## Setup

```bash
npm install
npm run db:setup   # applies supabase/schema.sql, seed.sql and scripts/seed-data.mjs (idempotent)
npm run dev
```

Open http://localhost:3000. Production: `npm run build && npm start`.

`.env.local` is preconfigured. `DATABASE_URL` uses the Supabase transaction **pooler** (`aws-1-ap-southeast-2.pooler.supabase.com:6543`) because the supplied direct `db.<ref>.supabase.co` endpoint publishes only an IPv6 record. `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` are server-only.

## Files

```
src/app/                  pages and API routes
  admin-man/               hidden admin console
  api/admin/*              authenticated CRUD (scholarships, quiz, updates, messages, stats)
  api/contact/             public contact form endpoint
  quiz/, scholarships/, updates/, about/, contact/
src/components/           UI, quiz, detail, browse, live updates, contact, admin editors
src/lib/                  supabase client, pg pool, auth, matching, validation, repositories
supabase/                 schema.sql + seed.sql (quiz + site updates)
scripts/                  setup-db.mjs + seed-data.mjs (researched scholarship catalogue)
```

Run `npm run db:setup` again at any time to restore the curated dataset — edits made in the admin panel to seeded slugs will be overwritten, so duplicate a scheme under a new slug before re-seeding if you want to keep custom changes.
