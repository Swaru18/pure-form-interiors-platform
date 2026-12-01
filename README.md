# Pure Form Interiors

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion, GSAP and Supabase.

## Run it

```
npm install
npm run dev
```

Without Supabase credentials the public site runs on the launch content in `src/content/catalog.ts`. Forms and sign-in then say plainly that the database is not connected. Nothing pretends to save.

## Connect Supabase

1. Create a project at supabase.com.
2. Copy `.env.example` to `.env.local` and fill in `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. No service-role key is used anywhere.
3. Apply the files in `supabase/migrations` in order, then `supabase/seed.sql`. Use the SQL editor, or `npx supabase link` followed by `npx supabase db push --include-seed`.
4. In Authentication > URL configuration, set the Site URL to your `SITE_URL` and add `<SITE_URL>/auth/confirm` as a redirect URL.
5. In Authentication > Email templates, paste `supabase/templates/confirmation.html` and `recovery.html`. These links work when the email is opened on another device. The default templates work only in the browser that asked.
6. Keep email confirmation on, set the minimum password length to 10, and configure your own SMTP sender. Supabase's built-in sender is heavily rate limited.
7. Sign up on the site, confirm the email, then make that account the first administrator in the SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

Later roles are assigned in the studio, under People. Contact details, rates, testimonials and client projects are all entered in the studio. Anything left empty is not shown.

## Roles

| Role | Can do |
|---|---|
| Customer | See and edit their own profile. See their own enquiries, consultations, projects and published items, and shared quotations. Respond to quotations. |
| Designer | Work on assigned projects and quotations, manage the portfolio, see leads assigned to them. |
| Project manager | Manage leads and consultations, open and run their own projects, quote for them. |
| Admin | Everything, including website content, settings and roles. |

Every rule is enforced by Row Level Security in `supabase/migrations/20261201000002_security.sql`. The checks in the application are a second layer.

## Deploy to Railway

`railway.json` sets the build, start and health check. Set these variables on the service before the first build, because they are needed at build time as well as at run time:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SITE_URL`, for example `https://your-service.up.railway.app`
- `HOSTNAME=0.0.0.0`

Railway supplies `PORT`. After changing `SITE_URL`, redeploy and update the Supabase URL configuration. Public pages are cached in the server's memory and disk, so run one replica, or add a shared Next.js cache handler before scaling out.

## Checks

```
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

- `npm test` applies the real migrations to an in-process Postgres (PGlite) and tests RLS, grants, triggers and storage policies.
- `npm run test:e2e` needs Google Chrome and a build made with `SUPABASE_URL=http://localhost:54399`. It runs the production server against `tests/mock-supabase.mjs`, where the database and its policies are real and the Auth and Storage services are stand-ins. Build again with your real variables before deploying.
- After changing a migration, run `npm run db:types`. After changing launch content, run `npm run db:seed`.

## Before launch

- Have the privacy and terms pages reviewed. They are marked as drafts in `src/components/layout/legal.tsx`.
- Review the launch copy. Process descriptions and service inclusions are written for you to confirm.
- See `public/images/SOURCES.md` for photography. Replace it with your own projects as they are approved.
- Add bot protection (Supabase Auth CAPTCHA, or a rate limit at the edge). Submissions are limited to five an hour for each email address.
