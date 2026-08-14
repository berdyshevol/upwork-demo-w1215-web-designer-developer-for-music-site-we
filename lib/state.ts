import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { decodePayload } from "./encode";
import type { Payload } from "./schema";

/**
 * Visitor-written state lives with the visitor: one signed cookie, plus the
 * result URL. Nothing is held in server memory — two requests to this demo are
 * two different serverless instances, and a module-level store would lose the
 * visitor's application between the submit and the next page.
 */

export const COOKIE = "taps_app";

// Tamper-evidence for a demo cookie that holds nothing secret (the visitor's own
// answers). Deliberately a constant: this demo must deploy with zero configuration
// and requires no environment variables at all.
const SIGNING_SECRET = "taps-conversion-hub-demo-v1";

function signature(value: string): string {
  return createHmac("sha256", SIGNING_SECRET).update(value).digest("base64url");
}

function verify(value: string, sig: string): boolean {
  const expected = Buffer.from(signature(value));
  const actual = Buffer.from(sig);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Safe in any server component. Never throws on a missing, stale or edited cookie. */
export async function readApplication(): Promise<{ payload: Payload; encoded: string } | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;

  const cut = raw.lastIndexOf(".");
  if (cut < 1) return null;

  const encoded = raw.slice(0, cut);
  if (!verify(encoded, raw.slice(cut + 1))) return null;

  const payload = decodePayload(encoded);
  return payload ? { payload, encoded } : null;
}

/** ONLY callable from a server action or route handler — `cookies().set` throws in a render. */
export async function writeApplication(encoded: string): Promise<void> {
  (await cookies()).set(COOKIE, `${encoded}.${signature(encoded)}`, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function deleteApplication(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
