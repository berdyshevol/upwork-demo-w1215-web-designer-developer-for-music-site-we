import { content, labelFor } from "./content";
import type { Application, Result, Tier } from "./schema";

/**
 * The deterministic scorer. It is the fallback when the AI call fails or no key
 * is set (FR6), and it also decides the recommended path when a model returns
 * one that is not in content.json.
 */

function weight(list: readonly { id: string; weight: number }[], id: string): number {
  return list.find((o) => o.id === id)?.weight ?? 0;
}

export function scoreOf(app: Application): number {
  const budget = weight(content.budgetBands, app.budgetBand);
  const timeline = weight(content.timelines, app.timeline);
  const linkPoints = Math.min(app.links.length, 2);
  const notesPoint = app.notes.length >= 40 ? 1 : 0;
  const scopePoint = app.projectType === "ep-album" || app.projectType === "development" ? 1 : 0;
  return budget + timeline + linkPoints + notesPoint + scopePoint;
}

export function tierOf(score: number): Tier {
  if (score >= 6) return "Priority";
  if (score >= 3) return "Standard";
  return "Not Yet";
}

export function recommendedPathFor(app: Application, tier: Tier): string {
  if (tier === "Not Yet") return "skool-community";
  if (app.projectType === "mix-only") return "mix-master";
  return tier === "Priority" ? "artist-development" : "studio-session";
}

function host(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return "your links";
  }
}

export function scoreApplication(app: Application): Result {
  const tier = tierOf(scoreOf(app));
  const project = labelFor(content.projectTypes, app.projectType);
  const budget = labelFor(content.budgetBands, app.budgetBand);
  const timeline = labelFor(content.timelines, app.timeline).toLowerCase();
  const first = host(app.links[0]);

  const reply =
    tier === "Priority"
      ? `${app.artistName}, a ${project} at ${budget} moving on a ${timeline} window is the shape of project this room is built for. I've put you in the Priority lane and I'll come back with dates — I'll have listened to ${first} before that reply lands.`
      : tier === "Standard"
        ? `${app.artistName}, a ${project} at ${budget} is workable; the ${timeline} timeline is the part we'd shape together first. You're in the Standard lane, which means a real conversation about scope before anyone books a day.`
        : `${app.artistName}, a ${project} at ${budget} while you're ${timeline} isn't a session yet, and saying that now beats a booking that disappoints us both. Not Yet is a timing call rather than a verdict on ${first} — come back when the songs and the budget have caught up to each other.`;

  return { tier, reply, recommendedPathId: recommendedPathFor(app, tier), source: "rules" };
}

/** Canned, deterministic stand-in for a live model — used by the `mock` provider. */
export function mockApplication(app: Application): Result {
  const tier = tierOf(scoreOf(app));
  const project = labelFor(content.projectTypes, app.projectType);
  const budget = labelFor(content.budgetBands, app.budgetBand);
  const timeline = labelFor(content.timelines, app.timeline).toLowerCase();

  return {
    tier,
    reply: `${app.artistName} — a ${project} at ${budget}, ${timeline}, with ${app.links.length} link${app.links.length === 1 ? "" : "s"} to go on. Read as a ${tier} fit, and the next move below is the one I'd actually make in your position.`,
    recommendedPathId: recommendedPathFor(app, tier),
    source: "ai",
  };
}
