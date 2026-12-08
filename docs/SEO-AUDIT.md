# SEO audit — peridotbylwe.com

Date: 2026-12-09 · Branch: `feature/backend-admin` · Site not live yet, so this
audits the code and a local build. No SEO tool (Ahrefs, Semrush) was
connected: search demand and difficulty below are judgement calls from web
searches, not measured data.

## Summary

The site's strength is distinctive, story-rich product content with names
nobody else competes for (Manaslu, Mayur, Durbar). Before this branch it had
critical problems: every page had the same title, crawlers and link previews
saw an empty page, the home page had no main heading, and there was no
sitemap. **This branch fixes all of those.** Each page, including perfumes
added later in the admin, now gets its own title, description, share image,
structured data and readable HTML. The three biggest remaining jobs are
off-site: **Google Search Console and a Google Business Profile, a single brand
spelling, and pages that answer what Nepali shoppers search for** (prices,
gifting). Overall: **strong foundation once launched**.

## Fixed on this branch

| Issue | Severity | Fix |
|---|---|---|
| Same `<title>` on every page | Critical | Unique titles per page, e.g. "Mayur — Regal Floral Extrait de Parfum \| Peridot by LWE" |
| Crawlers and WhatsApp/Facebook previews got an empty `<div id="root">` | Critical | `api/page.js` serves each page's tags, structured data and text in the HTML |
| Refreshing `/mayur` would 404 on hosting | Critical | Every path goes through `api/page.js`; unknown pages return a real 404 |
| No meta description, canonical or Open Graph tags | High | Generated per page from the perfume's own text |
| Home page had no H1 | High | H1 "Peridot by LWE — Luxury Extrait de Parfum from Nepal" |
| No sitemap or robots.txt | High | Live `/sitemap.xml` from the product list; robots.txt blocks `/admin` |
| No structured data | Medium | Organization, WebSite, ItemList (home); Product + Breadcrumb (perfume pages) |
| 1.8–2 MB hero images | High (speed) | Converted to JPEG: page images 4.8 MB → 0.8 MB |
| 514 KB JavaScript for every visitor | Medium (speed) | Admin library split out: 144 KB → 90 KB gzipped |
| Fonts loaded via CSS `@import` (render-blocking chain) | Medium (speed) | Loaded from `<head>` with preconnect |
| Small tap targets on phone (menu button, footer links, social icons) | Medium | Larger touch areas; shorter phone header |
| Navbar would overflow with many perfumes | Medium | More than four perfumes collapse into a "Fragrances" menu |
| `/admin` indexable | Medium | `noindex` header and tag |

## Technical SEO checklist

| Check | Status | Details |
|---|---|---|
| HTTPS | Pass (on launch) | Vercel issues the certificate automatically |
| Mobile viewport and layout | Pass | No sideways scroll at 375px; responsive grids |
| Tap targets | Pass | Fixed on this branch |
| Unique titles and descriptions | Pass | Per page, including new perfumes |
| Canonical tags | Pass | Absolute `https://peridotbylwe.com/...` |
| Sitemap | Pass | `/sitemap.xml`, regenerated hourly from the database |
| robots.txt | Pass | Allows all, blocks `/admin`, points to the sitemap |
| Structured data | Warning | Product schema has no `offers` (no prices), so Google won't show product rich results |
| Indexable HTML | Pass | Server sends real text; React takes over after load |
| Image alt text | Pass | All images have alt text |
| 404 handling | Pass | Real 404 status for unknown pages |
| Core Web Vitals | Warning | Hero is a 271 KB full-screen JPEG, fine but WebP/AVIF would be faster; measure after launch with PageSpeed Insights |
| `www` vs bare domain | To do | In Vercel, redirect `www.peridotbylwe.com` → `peridotbylwe.com` |
| Search Console | To do | Verify the domain and submit the sitemap after launch |

## On-page issues still open

| Page | Issue | Severity | Recommended fix |
|---|---|---|---|
| All | Brand spelled both "Peridot" and "Periidot" in the copy | High | Pick one spelling for the brand name and use it everywhere; split spellings weaken brand search |
| Perfume pages | No price | High | "perfume price in Nepal" is how people shop. Showing a price (or "from Rs …") would unlock product rich results; it's the client's business call |
| Perfume pages | Every perfume uses the same four detail photos | Medium | Upload perfume-specific photos in the admin; better for Google Images |
| About | "Signature fragrances" section is hard-coded copy | Low | Fine for three perfumes; new perfumes won't appear there |
| Contact | FAQ text exists but isn't on perfume pages | Low | Repeat delivery/returns FAQs on perfume pages |

## Keyword opportunities (estimates)

| Keyword | Est. difficulty | Opportunity | Current ranking | Intent | Content type |
|---|---|---|---|---|---|
| peridot perfume / peridot by lwe | Easy | High | Not ranking (not live) | Navigational | Home page |
| manaslu perfume | Easy | High | Not ranking | Navigational | Manaslu page |
| mayur perfume | Easy | High | Not ranking | Navigational | Mayur page |
| durbar perfume | Easy | High | Not ranking | Navigational | Durbar page |
| nepali perfume brand | Easy–moderate | High | Not ranking | Commercial | About page |
| luxury perfume nepal | Moderate | High | Not ranking | Commercial | Home page |
| perfume made in nepal | Easy | High | Not ranking | Commercial | About page and blog post |
| extrait de parfum nepal | Easy | Medium | Not ranking | Commercial | Perfume pages |
| perfume gift nepal | Moderate | High | Not ranking | Transactional | Gifting landing page |
| wedding gift perfume nepal | Easy | Medium | Not ranking | Transactional | Gifting landing page |
| corporate gifts nepal perfume | Easy | Medium | Not ranking | Transactional | Gifting landing page |
| men's perfume nepal | Hard | Medium | Not ranking | Commercial | Guide plus perfume pages |
| perfume price in nepal | Hard | Medium | Not ranking | Transactional | Needs prices on page |
| long lasting perfume nepal | Moderate | Medium | Not ranking | Commercial | Guide: what is Extrait de Parfum |
| what is extrait de parfum | Moderate | Medium | Not ranking | Informational | Blog post |
| perfume shop lalitpur / pulchowk | Easy | Medium | Not ranking | Local | Google Business Profile |
| best perfume for nepali weather | Easy | Low | Not ranking | Informational | Blog post |

## Content gaps

| Topic | Why it matters | Format | Priority | Effort |
|---|---|---|---|---|
| Gifting: weddings, corporate, festivals (Dashain, Tihar) | The contact form already offers gifting; seasonal demand in Nepal | Landing page | High | Moderate (half day) |
| "Perfume made in Nepal": the brand story with craft details | Owns the "Nepali brand" angle that retailers can't | About-page expansion or article | High | Moderate |
| What is Extrait de Parfum and why it lasts longer | Explains the premium against Rs 1–10k retail bottles | Blog post | Medium | Quick win |
| How to choose between Manaslu, Mayur and Durbar | Captures comparison intent; links all three pages | Guide | Medium | Quick win |
| Delivery and returns across Nepal and abroad | Trust signal; answers pre-purchase questions | FAQ section on perfume pages | Medium | Quick win |

## Competitors (retail, not like-for-like)

Nepali search results for perfume are dominated by retailers selling
international brands, not by Nepali fragrance houses. Peridot isn't fighting
them on "Dior Nepal"; its lane is "Nepali luxury perfume" plus its own names.

| Dimension | Peridot | Bonjour Nepal | Daraz Nepal | Winner |
|---|---|---|---|---|
| Positioning | Own Nepali brand, story-led | Designer bottles, Rs 6–11k | Marketplace, mass brands | Different lanes |
| Product pages | 3, deep content | Many, thin | Huge, thin | Peridot on depth |
| Prices shown | No | Yes | Yes | Competitors |
| Domain authority | New domain | Established | Very high | Competitors |
| Structured data | Yes (this branch) | Unverified | Yes | — |

Sources: [Bonjour Nepal: Bvlgari Aqva Marine listing](https://bonjournp.com/?p=29677) ·
[Daraz Nepal: Beardo Godfather listing](https://www.daraz.com.np/products/beardo-godfather-perfume-for-men-edp-100-ml-i434331822.html) ·
[Giftmandu: men's perfume](https://www.giftmandu.com/skinn-24seven-aqua-perfume-for-men-100ml/)

## Action plan

**Quick wins (this week, after launch)**
1. Verify `peridotbylwe.com` in Google Search Console and submit `/sitemap.xml`. *Impact: high · 30 min · needs the domain live.*
2. Create a Google Business Profile for the Pulchowk atelier with the WhatsApp number and site link. *Impact: high for local searches · 1 hr.*
3. Link the website from the Instagram, Facebook and TikTok bios. *Impact: medium · 15 min.*
4. Settle one brand spelling (Peridot or Periidot) and correct the copy. *Impact: high · 1 hr · client decision.*
5. Upload perfume-specific detail photos in the admin. *Impact: medium · 1 hr.*
6. Redirect `www` to the bare domain in Vercel. *Impact: low · 5 min.*

**Strategic (this quarter)**
1. Decide whether to show prices; if yes, add a price field and `offers` to the Product schema. *Impact: high · half day · client decision.*
2. Build a gifting landing page timed before Dashain and Tihar. *Impact: high · half day.*
3. Add a small journal (blog): Extrait de Parfum explained, choosing your scent, the story behind each name. *Impact: medium · multi-day.*
4. Earn links: Nepali lifestyle press, wedding planners, gifting directories. *Impact: high · ongoing.*
5. After a month of traffic, check Core Web Vitals in Search Console and switch the hero to AVIF/WebP if LCP is above 2.5s. *Impact: medium · 1–2 hrs.*
