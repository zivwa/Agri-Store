const fallbackWhatsAppNumber = "918074790269";

export const whatsAppNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || fallbackWhatsAppNumber).replace(/\D/g, "");
export const supportPhoneLabel = import.meta.env.VITE_SUPPORT_PHONE || "+91 8074790269";
export const supportPhoneHref = `tel:${supportPhoneLabel.replace(/[^\d+]/g, "")}`;

export function whatsAppHref(message?: string) {
  const base = `https://wa.me/${whatsAppNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
