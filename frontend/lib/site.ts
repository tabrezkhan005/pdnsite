export const SITE_NAME = "Perin Devi Natyalayam";
export const SITE_TAGLINE = "Kuchipudi classical dance";

export const DEFAULT_WHATSAPP_MESSAGE =
  "Namaste, I would like to know about Kuchipudi classes at Perin Devi Natyalayam.";

export const PUBLIC_NAV = [
  { href: "/about", label: "About" },
  { href: "/kuchipudi", label: "Kuchipudi" },
  { href: "/courses", label: "Courses" },
  { href: "/branches", label: "Branches" },
  { href: "/faculty", label: "Faculty" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export const FOOTER_QUICK_LINKS = [
  { href: "/admissions", label: "Admissions" },
  { href: "/demo", label: "Demo class" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/achievements", label: "Achievements" },
] as const;

export const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/refund", label: "Refund Policy" },
] as const;

/** Digits-only WhatsApp number from env, or null if unset. */
export function getWhatsAppNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 10 ? digits : null;
}

export function whatsappHref(message: string = DEFAULT_WHATSAPP_MESSAGE): string | null {
  const digits = getWhatsAppNumber();
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function siteUrl(path = "/"): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}
