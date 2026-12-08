import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// null when the site runs without a backend (it then shows the bundled data)
export const supabase = url && anonKey ? createClient(url, anonKey) : null;

export const IMAGE_BUCKET = "product-images";
