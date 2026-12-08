# Peridot — backend, admin and hosting design

## Why
The client (Peridot by LWE) must manage the site without a developer: add and
edit perfumes and photos, change contact details and social links, and see
customer enquiries. The site goes live at peridotbylwe.com.

## Goals
- Products, contact settings and enquiries live in a database.
- An admin at `/admin` with one client login: Products, Settings, Enquiries.
- New products get their own page at `/<slug>` and appear in the navbar,
  the product grid and the contact form, with no code change.
- Fix the audit issues: big images, refresh 404s on hosting, unused files,
  template README, no description / Open Graph tags.

## Non-goals
- No prices, cart, checkout or payments. Ordering stays on WhatsApp.
- No customer accounts. No multi-user roles beyond "admin".
- No visual redesign of the public site.

## Anti-goals
- The public site must never go blank because the backend is down or not yet
  configured: it falls back to the bundled copy of the three perfumes and the
  current contact details.
- Nobody but an admin may change data, even if public sign-up is left on.

## Approaches considered
1. **Vercel + Supabase (chosen).** Static React site on Vercel; Supabase gives
   Postgres, auth, image storage and row-level security. $0 to start, no server
   to run. Free projects pause after a week without traffic.
2. Node/Django API + Postgres on a VPS. Full control, never pauses, but
   ~$5–10/month and ongoing maintenance. Rejected: client bought a domain only.
3. PHP on cPanel shared hosting. Rejected: no hosting plan was bought.

## Design
- **Frontend talks to Supabase directly** with the public anon key.
  Row-level security does the access control; there is no custom API server.
- **Tables** (`supabase/schema.sql`):
  - `products`: slug (unique, url-safe), name, tagline, subtitle, vibe notes,
    three description paragraphs, bottle and packaging notes, top/heart/base
    notes, heritage note, five image URLs, `sort_order`, `is_visible`.
  - `site_settings`: one row — WhatsApp number, email, Instagram, Facebook,
    TikTok, location title, address, opening hours.
  - `enquiries`: name, phone, email, product interest, message, status
    (`new`/`handled`), created time. Length limits stop junk.
  - `admins`: user ids allowed to manage data. `is_admin()` checks it.
- **Access rules**: anyone reads visible products and settings; anyone inserts
  an enquiry; only admins read enquiries or write anything.
- **Photos**: public Supabase Storage bucket `product-images`; only admins
  upload. Seeded products point at `/images/products/*` served by Vercel.
- **Routing**: path-based (`/`, `/about`, `/contact`, `/admin`, `/<slug>`);
  `vercel.json` rewrites every path to `index.html` so refreshes work.
- **Admin** is lazy-loaded so visitors never download it.
- **Contact form** saves the enquiry (fire-and-forget, so the WhatsApp popup is
  not blocked) and then opens WhatsApp as before. Name and phone are required.

## Left to the builder
Exact admin layout (kept in the site's colours and fonts), form validation
messages, image upload size limit (5 MB).
