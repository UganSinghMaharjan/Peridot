// On Vercel, every page is served by api/page.js (which adds SEO tags).
// Vercel serves real files before rewrites, so the built index.html is
// renamed; otherwise "/" would skip the function. Local builds keep it.
import { rename } from "node:fs/promises";

if (process.env.VERCEL) {
  await rename("dist/index.html", "dist/app.html");
  console.log("postbuild: dist/index.html → dist/app.html");
}
