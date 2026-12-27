/** Minimum time a person needs to fill the contact form. */
export const MIN_FILL_MS = 3000;

/**
 * Cheap checks that need no external service. Returns the reason the
 * submission looks automated, or null if it looks human.
 */
export function spamReason(input: {
  message: string;
  elapsedMs: unknown;
}): string | null {
  const { message, elapsedMs } = input;

  if (typeof elapsedMs !== "number" || !Number.isFinite(elapsedMs)) {
    return "no-elapsed";
  }
  if (elapsedMs < MIN_FILL_MS) return "too-fast";

  // A real message of 10+ characters has more than one word.
  if (!/\s/.test(message.trim())) return "single-token-message";

  return null;
}

/**
 * Verifies a Turnstile token with Cloudflare.
 * - "ok": token valid
 * - "rejected": token missing or invalid
 * - "unavailable": Cloudflare could not be reached (caller decides)
 */
export async function verifyTurnstile(
  token: unknown,
  secret: string,
  remoteIp?: string
): Promise<"ok" | "rejected" | "unavailable"> {
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return "rejected";
  }

  const form = new URLSearchParams({ secret, response: token });
  if (remoteIp) form.set("remoteip", remoteIp);

  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body: form, signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return "unavailable";
    const data = (await res.json()) as { success?: boolean };
    return data.success === true ? "ok" : "rejected";
  } catch {
    return "unavailable";
  }
}
