import { formatWhatsapp } from "./contact.js";

// Page titles, descriptions and structured data. Shared by the browser
// (updates tags while navigating) and api/page.js (puts them in the HTML
// for Google, WhatsApp, Facebook and other link previews).

export const SITE_URL = "https://peridotbylwe.com";
export const SITE_NAME = "Peridot by LWE";
const DEFAULT_IMAGE = "/og-image.jpg";

const clip = (text, max) => {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).replace(/[\s,.;:–—-]+\S*$/, "")}…`;
};

const absolute = (url) =>
  !url ? `${SITE_URL}${DEFAULT_IMAGE}` : /^https?:\/\//.test(url) ? url : `${SITE_URL}${url}`;

function organization(settings) {
  const sameAs = [settings?.instagramUrl, settings?.facebookUrl, settings?.tiktokUrl].filter(Boolean);
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    ...(settings?.email ? { email: settings.email } : {}),
    ...(settings?.whatsappNumber ? { telephone: `+${settings.whatsappNumber}` } : {}),
    ...(settings?.address ? { address: settings.address } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

const breadcrumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

/**
 * @param {string} page   "home" | "about" | "contact" | a product slug | anything else
 * @returns {{title, description, path, image, type, noindex, jsonLd}}
 */
export function pageMeta(page, products = [], settings = {}) {
  const org = organization(settings);
  const names = products.map((p) => p.name);
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "";

  if (page === "home") {
    return {
      title: `${SITE_NAME} — Luxury Perfume from Nepal`,
      description: clip(
        `Handcrafted Extrait de Parfum inspired by Nepal${list ? `: ${list}` : ""}. Order on WhatsApp with express delivery in Nepal and worldwide shipping.`,
        160,
      ),
      path: "/",
      image: absolute(DEFAULT_IMAGE),
      type: "website",
      jsonLd: [
        org,
        { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, publisher: { "@id": org["@id"] } },
        {
          "@type": "ItemList",
          name: "Peridot fragrances",
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}/${p.slug}`,
            name: p.name,
          })),
        },
      ],
    };
  }

  if (page === "about") {
    return {
      title: `About Us — Nepali Luxury Fragrance House | ${SITE_NAME}`,
      description:
        "Peridot by LWE is a luxury fragrance house rooted in Nepal's heritage, landscapes and craft. Discover our story, vision and signature Extrait de Parfum.",
      path: "/about",
      image: absolute(DEFAULT_IMAGE),
      type: "website",
      jsonLd: [org, breadcrumbs([["Home", "/"], ["About", "/about"]])],
    };
  }

  if (page === "contact") {
    return {
      title: `Contact & Orders — WhatsApp, Email | ${SITE_NAME}`,
      description: clip(
        `Order or ask about Peridot perfumes on WhatsApp${settings.whatsappNumber ? ` (${formatWhatsapp(settings.whatsappNumber)})` : ""} or email. ${settings.address || "Lalitpur, Nepal"}. Express delivery across Nepal.`,
        160,
      ),
      path: "/contact",
      image: absolute(DEFAULT_IMAGE),
      type: "website",
      jsonLd: [org, breadcrumbs([["Home", "/"], ["Contact", "/contact"]])],
    };
  }

  const product = products.find((p) => p.slug === page);
  if (product) {
    const path = `/${product.slug}`;
    const kind = product.subtitle || "Extrait de Parfum";
    return {
      title: clip(`${product.name} — ${kind} | ${SITE_NAME}`, 70),
      description: clip(
        `${product.name}${product.tagline ? `: ${product.tagline}` : ""} ${product.desc1 || ""}`,
        160,
      ),
      path,
      image: absolute(product.mainImg),
      type: "product",
      jsonLd: [
        {
          "@type": "Product",
          "@id": `${SITE_URL}${path}#product`,
          name: `${product.name} ${kind}`.trim(),
          url: `${SITE_URL}${path}`,
          description: [product.desc1, product.desc2].filter(Boolean).join(" "),
          image: [product.mainImg, product.detailImg1, product.thumbTop]
            .filter(Boolean)
            .map(absolute),
          brand: { "@type": "Brand", name: SITE_NAME },
          category: "Perfume",
          additionalProperty: [
            ["Top notes", product.topNotes],
            ["Heart notes", product.heartNotes],
            ["Base notes", product.baseNotes],
          ]
            .filter(([, v]) => v)
            .map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
        },
        breadcrumbs([["Home", "/"], [product.name, path]]),
      ],
    };
  }

  return {
    title: `Page not found | ${SITE_NAME}`,
    description: "This page does not exist.",
    path: `/${page}`,
    image: absolute(DEFAULT_IMAGE),
    type: "website",
    noindex: true,
    jsonLd: [],
  };
}

export const jsonLdDocument = (items) =>
  items.length ? { "@context": "https://schema.org", "@graph": items } : null;
