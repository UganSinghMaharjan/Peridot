import { backendConfigured, fetchVisibleProducts } from "../src/lib/rest.js";
import { fallbackProducts } from "../src/lib/fallbackData.js";
import { SITE_URL } from "../src/lib/seo.js";

export default async function handler(req, res) {
  let products = fallbackProducts;
  if (backendConfigured) {
    try {
      products = await fetchVisibleProducts();
    } catch (err) {
      console.error("sitemap: using bundled products:", err.message);
    }
  }
  const urls = [
    ["/", "1.0"],
    ...products.map((p) => [`/${p.slug}`, "0.9"]),
    ["/about", "0.6"],
    ["/contact", "0.6"],
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, priority]) => `  <url><loc>${SITE_URL}${path}</loc><priority>${priority}</priority></url>`).join("\n")}
</urlset>
`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).send(xml);
}
