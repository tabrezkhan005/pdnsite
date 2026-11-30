/** Public marketing routes that must smoke-test green. */
export const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/kuchipudi",
  "/courses",
  "/branches",
  "/faculty",
  "/events",
  "/gallery",
  "/testimonials",
  "/achievements",
  "/admissions",
  "/contact",
  "/privacy",
  "/terms",
  "/refund",
] as const;

export const A11Y_SAMPLE_ROUTES = ["/", "/courses", "/gallery", "/admissions", "/contact"] as const;
