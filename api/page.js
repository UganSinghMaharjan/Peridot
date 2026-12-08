// Serves every page of the site with its own title, description, share
// preview, structured data and readable text already in the HTML, so Google
// and WhatsApp/Facebook/Instagram previews see the real page. The React app
// then takes over in the browser.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  backendConfigured,
  fetchSettings,
  fetchVisibleProducts,
} from "../src/lib/rest.js";
import { fallbackProducts, fallbackSettings } from "../src/lib/fallbackData.js";
import { SITE_URL, SITE_NAME, jsonLdDocument, pageMeta } from "../src/lib/seo.js";
import { formatWhatsapp, whatsappLink } from "../src/lib/contact.js";

const FIXED = ["home", "about", "contact", "admin"];

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// JSON inside <script>: stop "</script>" and friends from closing the tag.
const safeJson = (value) => JSON.stringify(value).replace(/</g, "\\u003c");

let templateCache;
async function template(req) {
  if (templateCache) return templateCache;
  try {
    templateCache = await readFile(join(process.cwd(), "dist", "app.html"), "utf8");
  } catch {
    const res = await fetch(`https://${req.headers.host}/app.html`);
    templateCache = await res.text();
  }
  return templateCache;
}

async function loadData() {
  if (!backendConfigured) return { products: fallbackProducts, settings: fallbackSettings };
  try {
    const [products, settings] = await Promise.all([fetchVisibleProducts(), fetchSettings()]);
    return { products, settings: { ...fallbackSettings, ...(settings || {}) } };
  } catch (err) {
    console.error("page: backend unavailable, using bundled data:", err.message);
    return { products: fallbackProducts, settings: fallbackSettings };
  }
}

function headTags(meta) {
  const url = `${SITE_URL}${meta.path}`;
  const ld = jsonLdDocument(meta.jsonLd);
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? "noindex" : "index, follow"}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${meta.type === "product" ? "product" : "website"}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(meta.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(meta.image)}" />`,
    ld ? `<script type="application/ld+json" id="ld-json">${safeJson(ld)}</script>` : "",
  ].join("\n    ");
}

// Plain readable version of the page. React replaces it as soon as it loads.
function bodyHtml(page, { products, settings }) {
  const nav = [
    `<a href="/">Home</a>`,
    `<a href="/about">About</a>`,
    ...products.map((p) => `<a href="/${esc(p.slug)}">${esc(p.name)}</a>`),
    `<a href="/contact">Contact</a>`,
  ].join(" · ");
  const product = products.find((p) => p.slug === page);
  let main;

  if (product) {
    main = `
      <h1>${esc(product.name)} — ${esc(product.subtitle)}</h1>
      <p><strong>${esc(product.tagline)}</strong> ${esc(product.vibeNotes)}</p>
      <img src="${esc(product.mainImg)}" alt="${esc(product.name)} ${esc(product.subtitle || "perfume")}" width="400" />
      <p>${esc(product.desc1)}</p><p>${esc(product.desc2)}</p><p><em>${esc(product.desc3)}</em></p>
      <h2>Scent profile</h2>
      <ul><li>Top notes: ${esc(product.topNotes)}</li><li>Heart notes: ${esc(product.heartNotes)}</li><li>Base notes: ${esc(product.baseNotes)}</li></ul>
      <h2>The bottle &amp; delivery</h2><p>${esc(product.bottleNote)}</p><p>${esc(product.packagingNote)}</p>
      <p><a href="${esc(whatsappLink(settings.whatsappNumber, `Hello Peridot! I would like to inquire and order the ${product.name} Extrait de Parfum.`))}">Order ${esc(product.name)} on WhatsApp</a></p>`;
  } else if (page === "about") {
    main = `<h1>About ${SITE_NAME}</h1><p>A luxury fragrance house born from the essence of Nepal: its heritage, people and landscapes, crafted into Extrait de Parfum.</p>`;
  } else if (page === "contact") {
    main = `<h1>Contact ${SITE_NAME}</h1>
      <p>WhatsApp: <a href="${esc(whatsappLink(settings.whatsappNumber))}">${esc(formatWhatsapp(settings.whatsappNumber))}</a></p>
      <p>Email: <a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></p>
      <p>${esc(settings.address)} · ${esc(settings.hours)}</p>`;
  } else if (page === "home") {
    main = `<h1>${SITE_NAME} — Luxury Extrait de Parfum from Nepal</h1>
      <ul>${products
        .map((p) => `<li><a href="/${esc(p.slug)}">${esc(p.name)}</a> — ${esc(p.tagline)}</li>`)
        .join("")}</ul>`;
  } else {
    main = `<h1>Page not found</h1><p><a href="/">Back to ${SITE_NAME}</a></p>`;
  }

  return `<div class="mx-auto max-w-3xl px-6 py-10 text-box-light"><nav aria-label="Main">${nav}</nav><main>${main}</main></div>`;
}

export default async function handler(req, res) {
  const raw = String(req.query?.path ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
  const page = raw ? raw.split("/")[0] : "home";
  const html = await template(req);

  if (page === "admin") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex");
    return res
      .status(200)
      .send(
        html.replace(
          /<!--seo:start-->[\s\S]*?<!--seo:end-->/,
          `<title>Admin — ${SITE_NAME}</title>\n    <meta name="robots" content="noindex, nofollow" />`,
        ),
      );
  }

  const data = await loadData();
  const meta = pageMeta(page, data.products, data.settings);
  const known = FIXED.includes(page) || data.products.some((p) => p.slug === page);

  const out = html
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, headTags(meta))
    .replace(
      '<div id="root"></div>',
      `<div id="root">${bodyHtml(page, data)}</div>\n    <script type="application/json" id="site-data">${safeJson(data)}</script>`,
    );

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  // Cached at Vercel's edge for 5 minutes; admin changes show within that time.
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  return res.status(known ? 200 : 404).send(out);
}
