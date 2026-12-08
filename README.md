# Peridot by LWE

Website for Peridot by LWE, luxury fragrances from Nepal — **peridotbylwe.com**.

- **Website:** React 19 + Vite + Tailwind CSS 4, hosted on **Vercel**.
- **Backend:** **Supabase** (Postgres database, admin login, photo storage).
  The site talks to Supabase directly; row-level security decides who can
  change what. There is no separate server.
- **Admin:** `peridotbylwe.com/admin` — manage perfumes and photos, contact
  details and social links, and read contact-form enquiries.

- **SEO:** every page, including perfumes added in the admin, is served by
  `api/page.js` with its own title, description, share preview and
  structured data, plus a live `/sitemap.xml`. See
  [docs/SEO-AUDIT.md](docs/SEO-AUDIT.md).

Orders happen on WhatsApp. If the backend is unreachable or not configured,
the site still shows the original three perfumes and contact details.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the two Supabase values
npm run dev
```

Without `.env.local` the site runs on the bundled data and `/admin` shows a
"backend not connected" message.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with oxlint |

## One-time setup

### 1. Supabase
1. Create a project (region: South Asia / Mumbai).
2. **SQL Editor → New query**: paste all of [`supabase/schema.sql`](supabase/schema.sql) and **Run**.
   It creates the tables, security rules, the `product-images` bucket, and
   the starting perfumes and contact details. Running it again is safe.
3. **Authentication → Users → Add user**: the client's email and password,
   tick **Auto Confirm User**.
4. Make that user an admin (SQL Editor):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'client@example.com'
   on conflict do nothing;
   ```
5. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up".
6. **Project Settings → API**: copy the **Project URL** and the
   **anon / publishable** key. Never use the `service_role` / secret key in the site.

### 2. Vercel
1. **Add New → Project** and import this GitHub repository.
2. Framework preset: **Vite** (build `npm run build`, output `dist`).
3. **Environment Variables**: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Deploy. `vercel.json` sends every page through `api/page.js`, so `/mayur`
   or `/admin` work on refresh and each page has its own SEO tags.
5. After the domain works: add the site to **Google Search Console** and
   submit `https://peridotbylwe.com/sitemap.xml`.

### 3. Domain (DNS is at Himalayan Hosting)
In Vercel → Project → **Settings → Domains**, add `peridotbylwe.com` and
`www.peridotbylwe.com`. Vercel shows the exact records; usually:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

Add them in the Himalayan Hosting DNS panel. HTTPS is issued automatically.

## Project layout

```
api/
  page.js              serves each page with its SEO tags and readable text
  sitemap.js           /sitemap.xml built from the live product list
src/
  App.jsx              routing: /, /about, /contact, /admin, /<perfume>
  lib/                 data loading (rest.js), SEO tags (seo.js), fallback data
  admin/               admin screens (loaded only on /admin)
  *.jsx                public site sections and pages
public/images/products starting product photos
supabase/schema.sql    database, security rules, storage, starting data
```

## Notes
- Admin changes reach Google and link previews within about 5 minutes
  (pages are cached at Vercel's edge); visitors see them on their next visit.
- Supabase free projects pause after about a week with no requests at all;
  normal site traffic keeps it awake. A paused project shows the bundled data
  until it is resumed from the Supabase dashboard.
- The About page's "signature fragrances" section is written copy, not
  database data; edit it in `src/AboutPage.jsx`.
