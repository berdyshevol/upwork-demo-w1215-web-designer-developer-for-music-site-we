/**
 * Bring Your Own Key. The visitor's key lives in their own localStorage and is
 * used for browser → provider calls only. It is never sent to this app's server,
 * never logged, and there is no server-side key anywhere in this demo.
 */

export const BYOK_KEY = "byok";

export const PROVIDERS = [
  {
    id: "anthropic",
    label: "Anthropic",
    models: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  },
  {
    id: "openai",
    label: "OpenAI",
    models: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  },
  {
    id: "google",
    label: "Google",
    models: ["gemini-2.0-flash", "gemini-2.5-pro"],
  },
] as const;

export type ProviderId = (typeof PROVIDERS)[number]["id"];

export interface ByokSettings {
  provider: string;
  apiKey: string;
  model: string;
}

export function providerLabel(id: string): string {
  return PROVIDERS.find((p) => p.id === id)?.label ?? id;
}

export function modelsFor(id: string): readonly string[] {
  return PROVIDERS.find((p) => p.id === id)?.models ?? [];
}

export function readByok(): ByokSettings | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ByokSettings>;
    if (!parsed?.provider || !parsed?.apiKey || !parsed?.model) return null;
    return { provider: parsed.provider, apiKey: parsed.apiKey, model: parsed.model };
  } catch {
    return null;
  }
}

export function writeByok(settings: ByokSettings): void {
  window.localStorage.setItem(BYOK_KEY, JSON.stringify(settings));
}

export function clearByok(): void {
  window.localStorage.removeItem(BYOK_KEY);
}

export const BYOK_HINT =
  "Choose a provider and paste your API key in Settings to enable live AI.";
