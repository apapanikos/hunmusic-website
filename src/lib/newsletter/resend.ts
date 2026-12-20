import "server-only";

/**
 * Mailing-list provider: Resend.
 *
 * Replaced Kit, which started returning 401 "Authentication Failed" when the
 * trial lapsed. The provider surface is deliberately this one file and this one
 * function — the Server Action and the form know only the three-state result,
 * so swapping again costs an afternoon, not a rewrite.
 *
 * Why Resend for this site: API access is on the free plan without ambiguity,
 * mail can go out from hunmusic.com rather than a provider's domain, and
 * nothing injects a "sent with …" badge into a fan's inbox.
 */

const API_ROOT = "https://api.resend.com";

/** A third party on the critical path of a form submission gets a deadline. */
const TIMEOUT_MS = 8000;

/**
 * Required. Resend rejects requests without a User-Agent with a 403 — a failure
 * that looks exactly like a bad key if you haven't read their introduction page.
 */
const USER_AGENT = "hunmusic.com signup (+https://hunmusic.com)";

export type SubscribeResult =
  /** Newly added. */
  | { status: "subscribed" }
  /** Already on the list — a success from the visitor's point of view. */
  | { status: "already" }
  /** Unrecoverable; `reason` is for the server log, never the visitor. */
  | { status: "error"; reason: string };

function headers(apiKey: string): HeadersInit {
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "User-Agent": USER_AGENT,
  };
}

/**
 * Adds an address to the list.
 *
 * Two calls, because Resend's create-contact response can't tell you whether it
 * made a contact or found one: the body is `{object, id}` either way, and the
 * duplicate behaviour isn't documented. So we look the address up first and let
 * that decide which confirmation the page shows.
 *
 * A failed *lookup* never blocks a signup — if that call errors we fall through
 * and create, because being told "you're in" twice is a far better outcome than
 * turning away someone who wanted in.
 */
export async function subscribeEmail(email: string): Promise<SubscribeResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { status: "error", reason: "RESEND_API_KEY is not set — see .env.example" };
  }

  // ── 1. Already known? ────────────────────────────────────────────────────
  try {
    const found = await fetch(`${API_ROOT}/contacts/${encodeURIComponent(email)}`, {
      method: "GET",
      headers: headers(apiKey),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (found.ok) return { status: "already" };
  } catch {
    // Swallowed on purpose — see the note above.
  }

  // ── 2. Create. ───────────────────────────────────────────────────────────
  /**
   * Optional. Resend deprecated Audiences in favour of Segments; set this to
   * drop every signup into one, which is what a broadcast targets. Without it
   * contacts still land in the account, just ungrouped.
   */
  const segmentId = process.env.RESEND_SEGMENT_ID;

  let response: Response;
  try {
    response = await fetch(`${API_ROOT}/contacts`, {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify({
        email,
        unsubscribed: false,
        ...(segmentId ? { segments: [{ id: segmentId }] } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (cause) {
    const timedOut = cause instanceof Error && cause.name === "TimeoutError";
    return {
      status: "error",
      reason: timedOut
        ? `Resend did not respond within ${TIMEOUT_MS}ms`
        : `fetch failed: ${String(cause)}`,
    };
  }

  if (response.ok) return { status: "subscribed" };

  /*
   * Resend's own error table is inconsistent about which status an invalid key
   * returns (400, 401 and 403 all appear), so the log quotes the body rather
   * than translating the status into a diagnosis that might be wrong. 429 is
   * the documented rate limit: 10 requests/second per team.
   */
  const body = await response.text().catch(() => "");
  const hint =
    response.status === 429
      ? " (rate limited — 10 req/s per team)"
      : response.status === 401 || response.status === 403 || response.status === 400
        ? " (check RESEND_API_KEY is valid, active, and has send/contact access)"
        : "";

  return {
    status: "error",
    reason: `Resend returned ${response.status}${hint}: ${body.slice(0, 300)}`,
  };
}
