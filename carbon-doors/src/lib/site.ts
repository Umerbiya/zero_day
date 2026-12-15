/**
 * Business constants. Replace the placeholders before launch
 * (or override via NEXT_PUBLIC_* environment variables).
 */
export const SITE = {
  brand: "ZEMEN",
  /** International format, digits only — PLACEHOLDER, replace with the real showroom WhatsApp line. */
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "251911000000",
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE_DISPLAY ?? "+251 911 000 000",
  /** PLACEHOLDER showroom details. */
  showroomArea: "Bole, Addis Ababa",
  hours: { en: "Mon – Sat · 09:00 – 18:00 EAT", am: "ሰኞ – ቅዳሜ · 3:00 – 12:00 (የኢትዮጵያ አቆጣጠር)" },
  mapsUrl: "https://maps.google.com/?q=Bole,+Addis+Ababa",
} as const;
