// Database rows use snake_case; the site uses camelCase.

export const PRODUCT_FIELDS = [
  ["slug", "slug"],
  ["name", "name"],
  ["tagline", "tagline"],
  ["subtitle", "subtitle"],
  ["vibeNotes", "vibe_notes"],
  ["desc1", "desc1"],
  ["desc2", "desc2"],
  ["desc3", "desc3"],
  ["bottleNote", "bottle_note"],
  ["packagingNote", "packaging_note"],
  ["topNotes", "top_notes"],
  ["heartNotes", "heart_notes"],
  ["baseNotes", "base_notes"],
  ["heritageNote", "heritage_note"],
  ["mainImg", "main_img"],
  ["detailImg1", "detail_img1"],
  ["detailImg2", "detail_img2"],
  ["thumbTop", "thumb_top"],
  ["thumbBottom", "thumb_bottom"],
  ["sortOrder", "sort_order"],
  ["isVisible", "is_visible"],
];

export const SETTINGS_FIELDS = [
  ["whatsappNumber", "whatsapp_number"],
  ["email", "email"],
  ["instagramUrl", "instagram_url"],
  ["facebookUrl", "facebook_url"],
  ["tiktokUrl", "tiktok_url"],
  ["locationTitle", "location_title"],
  ["address", "address"],
  ["hours", "hours"],
];

const fromRow = (fields) => (row) => {
  const out = row.id ? { id: row.id } : {};
  for (const [camel, snake] of fields) out[camel] = row[snake];
  return out;
};

const toRow = (fields) => (obj) => {
  const out = {};
  for (const [camel, snake] of fields) {
    if (obj[camel] !== undefined) out[snake] = obj[camel];
  }
  return out;
};

export const productFromRow = fromRow(PRODUCT_FIELDS);
export const productToRow = toRow(PRODUCT_FIELDS);
export const settingsFromRow = fromRow(SETTINGS_FIELDS);
export const settingsToRow = toRow(SETTINGS_FIELDS);
