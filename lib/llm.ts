import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { ByokSettings } from "./byok";

/**
 * Returns a model instance built from the visitor's own key, configured to call
 * the provider directly from the browser. Nothing here ever runs on the server:
 * this app holds no credentials of its own.
 */
export function getModel({ provider, apiKey, model }: ByokSettings) {
  // The factories accept the browser escape hatch at runtime; their published
  // option types are provider-specific, hence the single cast per factory.
  const options = (extra?: Record<string, string>) =>
    ({ apiKey, dangerouslyAllowBrowser: true, headers: extra }) as never;

  switch (provider) {
    case "anthropic":
      return createAnthropic(
        options({ "anthropic-dangerous-direct-browser-access": "true" }),
      )(model);
    case "openai":
      return createOpenAI(options())(model);
    case "google":
      return createGoogleGenerativeAI(options())(model);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
