"use server";

import { revalidatePath } from "next/cache";
import { decodePayload } from "@/lib/encode";
import { deleteApplication, writeApplication } from "@/lib/state";

/**
 * The only two writes in the app, and both of them write to the visitor's own
 * cookie. No server-side store exists, so no instance can be holding state that
 * another instance is missing.
 */

export async function saveApplication(encoded: string): Promise<{ ok: boolean }> {
  if (!decodePayload(encoded)) return { ok: false };
  await writeApplication(encoded);
  revalidatePath("/apply");
  return { ok: true };
}

export async function startOver(): Promise<void> {
  await deleteApplication();
  revalidatePath("/apply");
}
