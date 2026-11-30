/**
 * Consent / privacy version strings shown on public forms.
 * Must match backend PUBLIC_CONSENT_TEXT_VERSION / PUBLIC_PRIVACY_POLICY_VERSION
 * so the label the user sees matches what is recorded server-side.
 */
export const CONSENT_TEXT_VERSION = "consent-2026-11-30";
export const PRIVACY_POLICY_VERSION = "privacy-2026-11-30";

/** Visible label body (excluding the Privacy Policy link, rendered by the form). */
export const CONSENT_LABEL_PREFIX =
  "I have read the";
export const CONSENT_LABEL_SUFFIX =
  "and agree to be contacted about this request. The versions recorded with this submission are";
