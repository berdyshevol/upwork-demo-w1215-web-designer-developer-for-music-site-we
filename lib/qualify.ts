import { content, labelFor } from "./content";
import { readByok } from "./byok";
import { mockApplication, recommendedPathFor, scoreApplication, scoreOf, tierOf } from "./scorer";
import { aiResultSchema, type Application, type Result } from "./schema";

function buildPrompt(app: Application): string {
  const project = labelFor(content.projectTypes, app.projectType);
  const budget = labelFor(content.budgetBands, app.budgetBand);
  const timeline = labelFor(content.timelines, app.timeline);
  const intent = labelFor(content.intents, app.intent);
  const paths = content.recommendations.map((r) => `- ${r.id}: ${r.label} — ${r.blurb}`).join("\n");

  return [
    `You are ${content.profile.name}, a producer and mixer, triaging an application for studio time and artist development. Write as yourself: direct, warm, no marketing language.`,
    "",
    "The application:",
    `- Here for: ${intent}`,
    `- Artist: ${app.artistName}`,
    `- Project: ${project}`,
    `- Budget: ${budget}`,
    `- Timeline: ${timeline}`,
    `- Links: ${app.links.join(", ")}`,
    `- In their words: ${app.notes || "(nothing added)"}`,
    "",
    "Return:",
    '- tier: "Priority" (serious, funded, ready), "Standard" (real but needs shaping), or "Not Yet" (too early).',
    "- reply: exactly two sentences, addressed to them by name, quoting back specifics they actually gave. No greeting, no sign-off.",
    "- recommendedPathId: exactly one id from this list:",
    paths,
  ].join("\n");
}

/**
 * One entry point for the qualification decision.
 *
 * No key → the deterministic scorer, silently (FR6). A live key → the visitor's
 * own provider, called from their browser, with the same scorer as the fallback
 * if anything at all goes wrong.
 */
export async function qualify(app: Application): Promise<Result> {
  const byok = readByok();
  if (!byok) return scoreApplication(app);

  // Test/demo sentinel: exercises the whole "live AI" path with no network call.
  if (byok.provider === "mock") return mockApplication(app);

  try {
    const [{ generateObject }, { getModel }] = await Promise.all([
      import("ai"),
      import("./llm"),
    ]);

    const { object } = await generateObject({
      model: getModel(byok),
      schema: aiResultSchema,
      prompt: buildPrompt(app),
    });

    const known = content.recommendations.some((r) => r.id === object.recommendedPathId);
    return {
      tier: object.tier,
      reply: object.reply.trim().slice(0, 1200),
      recommendedPathId: known
        ? object.recommendedPathId
        : recommendedPathFor(app, tierOf(scoreOf(app))),
      source: "ai",
    };
  } catch {
    return scoreApplication(app);
  }
}
