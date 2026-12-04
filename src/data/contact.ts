/** Aark's admissions WhatsApp number, international format without "+". */
export const WHATSAPP_NUMBER = '923307647648';

/** The same number formatted for display. */
export const PHONE_DISPLAY = '+92 330 7647648';

/** wa.me link to Aark's WhatsApp, optionally with a prefilled message. */
export function whatsappHref(text?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
