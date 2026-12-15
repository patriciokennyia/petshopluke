export function whatsappLink(number: string, text: string): string {
  const clean = number.replace(/[^\d]/g, "");
  const base = clean ? `https://wa.me/${clean}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}
