// ============================================================================
// ACCESS CONTROL & COUPLE DEFAULTS — EDIT THESE TWO EMAILS BEFORE USING
// ============================================================================
// Replace these placeholders with the two Gmail addresses allowed to sign in.
// IMPORTANT: You MUST also update the exact same two email strings inside
// `firestore.rules` so Firebase blocks everyone else on the server side too.
export const ALLOWED_EMAIL_1 = "djcobrica@gmail.com";
export const ALLOWED_EMAIL_2 = "eminaarif@gmail.com";

export const DEFAULT_PARTNER_1_NAME = "Faris";
export const DEFAULT_PARTNER_2_NAME = "Emina";
export const DEFAULT_RELATIONSHIP_START_DATE = "2026-03-20";

export function isEmailAllowed(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const allowed = [ALLOWED_EMAIL_1, ALLOWED_EMAIL_2].map((e) =>
    e.trim().toLowerCase()
  );
  return allowed.includes(normalized);
}
