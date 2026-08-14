import { z } from "zod";
import { content } from "./content";

/**
 * Option sets are validated against content/site.json rather than duplicated as
 * TypeScript literals — adding a budget band to the JSON must not require a
 * code change (FR2).
 */
const oneOf = (list: readonly { id: string }[], label: string) =>
  z.string().refine((v) => list.some((o) => o.id === v), { message: `Choose ${label}.` });

export const applicationSchema = z.object({
  intent: oneOf(content.intents, "what you're here for"),
  artistName: z.string().trim().min(2, "Tell me who you are.").max(80),
  projectType: oneOf(content.projectTypes, "a project type"),
  budgetBand: oneOf(content.budgetBands, "a budget band"),
  timeline: oneOf(content.timelines, "a timeline"),
  links: z
    .array(z.string().trim().url("Links need to be full URLs, starting with https://"))
    .min(1, "One link at least — I need to hear something.")
    .max(4),
  notes: z.string().trim().max(500).default(""),
});

export type Application = z.infer<typeof applicationSchema>;

export const TIERS = ["Priority", "Standard", "Not Yet"] as const;
export type Tier = (typeof TIERS)[number];

export const resultSchema = z.object({
  tier: z.enum(TIERS),
  reply: z.string().min(1).max(1200),
  recommendedPathId: oneOf(content.recommendations, "a recommended path"),
  source: z.enum(["ai", "rules"]),
});

export type Result = z.infer<typeof resultSchema>;

/** What travels in the result URL and in the cookie: the answers and the verdict. */
export const payloadSchema = z.object({
  a: applicationSchema,
  r: resultSchema,
});

export type Payload = z.infer<typeof payloadSchema>;

/** The slice the model is asked for — `source` is decided by the caller, not the model. */
export const aiResultSchema = z.object({
  tier: z.enum(TIERS),
  reply: z.string(),
  recommendedPathId: z.string(),
});
