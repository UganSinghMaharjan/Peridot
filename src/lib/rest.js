// Tiny read/insert client for the public site. Uses Supabase's REST API
// with plain fetch, so visitors don't download the full Supabase library
// (that loads only on /admin). Also used by the Vercel functions.

import { productFromRow, settingsFromRow } from "./mappers.js";

const env = (key) =>
  (typeof import.meta !== "undefined" && import.meta.env?.[key]) ||
  (typeof process !== "undefined" && process.env?.[key]) ||
  "";

const URL_ = env("VITE_SUPABASE_URL");
const KEY = env("VITE_SUPABASE_ANON_KEY");

export const backendConfigured = Boolean(URL_ && KEY);

async function rest(path, init = {}) {
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Backend ${res.status}: ${await res.text()}`);
  return res.status === 204 || res.status === 201 ? null : res.json();
}

// Any photo left empty in the admin falls back to the main photo.
export function withImageFallbacks(p) {
  const img = (v) => v || p.mainImg;
  return {
    ...p,
    detailImg1: img(p.detailImg1),
    detailImg2: img(p.detailImg2),
    thumbTop: img(p.thumbTop),
    thumbBottom: img(p.thumbBottom),
  };
}

export async function fetchVisibleProducts() {
  const rows = await rest(
    "products?select=*&is_visible=eq.true&order=sort_order.asc,created_at.asc",
  );
  return rows.map(productFromRow).map(withImageFallbacks);
}

export async function fetchSettings() {
  const rows = await rest("site_settings?select=*&id=eq.1");
  return rows[0] ? settingsFromRow(rows[0]) : null;
}

const clip = (value, max) => String(value || "").trim().slice(0, max);

export async function submitEnquiry(form) {
  await rest("enquiries", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      name: clip(form.name, 120),
      phone: clip(form.phone, 30),
      email: clip(form.email, 200),
      product_interest: clip(form.productInterest, 120),
      message: clip(form.message, 3000),
    }),
    keepalive: true, // finishes even if the visitor switches to WhatsApp
  });
}
