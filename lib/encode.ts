import { payloadSchema, type Payload } from "./schema";

/** base64url, using only APIs that exist identically in the browser and in Node. */
function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodePayload(payload: Payload): string {
  return toBase64Url(JSON.stringify(payload));
}

/** Never throws: a truncated, tampered or stale link renders a friendly screen. */
export function decodePayload(raw: string | undefined | null): Payload | null {
  if (!raw) return null;
  try {
    const parsed = payloadSchema.safeParse(JSON.parse(fromBase64Url(raw)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
