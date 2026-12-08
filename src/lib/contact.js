// "9779708050674" → "+977 9708050674"
export function formatWhatsapp(number = "") {
  const digits = String(number).replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("977")) return `+977 ${digits.slice(3)}`;
  return `+${digits}`;
}

export function whatsappLink(number, text) {
  const digits = String(number || "").replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
