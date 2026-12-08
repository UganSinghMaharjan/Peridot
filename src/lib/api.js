import { supabase, IMAGE_BUCKET } from "./supabase.js";
import {
  productFromRow,
  productToRow,
  settingsFromRow,
  settingsToRow,
} from "./mappers.js";

function need() {
  if (!supabase) throw new Error("The backend is not configured.");
  return supabase;
}

function check({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

// ── Admin ────────────────────────────────────────────────────

export async function fetchAllProducts() {
  const rows = check(
    await need()
      .from("products")
      .select("*")
      .order("sort_order")
      .order("created_at"),
  );
  return rows.map(productFromRow);
}

export async function fetchSettings() {
  const row = check(
    await need().from("site_settings").select("*").eq("id", 1).maybeSingle(),
  );
  return row ? settingsFromRow(row) : null;
}

export async function saveProduct(product) {
  const row = productToRow(product);
  const query = product.id
    ? need().from("products").update(row).eq("id", product.id)
    : need().from("products").insert(row);
  return productFromRow(check(await query.select().single()));
}

export async function deleteProduct(id) {
  check(await need().from("products").delete().eq("id", id));
}

export async function saveSettings(settings) {
  return settingsFromRow(
    check(
      await need()
        .from("site_settings")
        .update(settingsToRow(settings))
        .eq("id", 1)
        .select()
        .single(),
    ),
  );
}

export async function fetchEnquiries() {
  return check(
    await need()
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
  );
}

export async function setEnquiryStatus(id, status) {
  check(await need().from("enquiries").update({ status }).eq("id", id));
}

export async function deleteEnquiry(id) {
  check(await need().from("enquiries").delete().eq("id", id));
}

export async function uploadProductImage(file, slug) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${slug || "product"}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;
  check(
    await need()
      .storage.from(IMAGE_BUCKET)
      .upload(path, file, { cacheControl: "31536000", upsert: false }),
  );
  return need().storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function isCurrentUserAdmin() {
  const { data } = await need().auth.getUser();
  if (!data.user) return false;
  const rows = check(
    await need().from("admins").select("user_id").eq("user_id", data.user.id),
  );
  return rows.length > 0;
}
