import site from "@/content/site.json";

/**
 * The whole site reads from one seeded, read-only JSON file. Nothing here is
 * ever mutated at runtime — visitor writes live in a cookie and in the result
 * URL (see lib/state.ts and lib/encode.ts).
 */
export const content = site;

export type Credit = (typeof site)["credits"][number];
export type SessionType = (typeof site)["sessionTypes"][number];
export type PathCard = (typeof site)["paths"][number];
export type Recommendation = (typeof site)["recommendations"][number];
export type Option = { id: string; label: string };

export const roles = Array.from(new Set(site.credits.map((c) => c.role)));

export function labelFor(list: readonly Option[], id: string): string {
  return list.find((o) => o.id === id)?.label ?? id;
}

export function recommendation(id: string): Recommendation {
  return site.recommendations.find((r) => r.id === id) ?? site.recommendations[1];
}

/** `"#3a2a6b,#0d0a1c"` → a CSS gradient, so artwork needs no image files. */
export function artworkStyle(artwork: string) {
  const [from, to] = artwork.split(",");
  return { backgroundImage: `linear-gradient(145deg, ${from} 0%, ${to} 100%)` };
}
