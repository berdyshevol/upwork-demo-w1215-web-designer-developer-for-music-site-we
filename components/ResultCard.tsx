import Link from "next/link";
import { content, labelFor, recommendation } from "@/lib/content";
import type { Application, Result } from "@/lib/schema";

const TIER_STYLES: Record<string, string> = {
  Priority: "border-gold/60 bg-gold/10 text-gold",
  Standard: "border-sky-400/50 bg-sky-400/10 text-sky-300",
  "Not Yet": "border-edge bg-white/5 text-muted",
};

export function TierBadge({ tier }: { tier: string }) {
  return (
    <span
      data-testid="tier-badge"
      className={`inline-flex rounded-full border px-4 py-1.5 text-sm tracking-wide ${TIER_STYLES[tier] ?? TIER_STYLES["Not Yet"]}`}
    >
      {tier}
    </span>
  );
}

export function RecommendedPath({ id }: { id: string }) {
  const path = recommendation(id);
  const label = `${path.label} →`;

  return (
    <div className="panel mt-8 flex flex-col gap-5 p-7 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="eyebrow">The one next move</p>
        <p className="font-display mt-2 text-2xl">{path.label}</p>
        <p className="mt-2 max-w-lg text-sm text-muted">{path.blurb}</p>
      </div>
      {path.kind === "external" ? (
        <a
          data-testid="recommended-path"
          href={path.href}
          target="_blank"
          rel="noreferrer"
          className="btn-primary shrink-0"
        >
          {label}
        </a>
      ) : (
        <Link data-testid="recommended-path" href={path.href} className="btn-primary shrink-0">
          {label}
        </Link>
      )}
    </div>
  );
}

export function AnswerList({ app }: { app: Application }) {
  const rows = [
    ["Here for", labelFor(content.intents, app.intent)],
    ["Project", labelFor(content.projectTypes, app.projectType)],
    ["Budget", labelFor(content.budgetBands, app.budgetBand)],
    ["Timeline", labelFor(content.timelines, app.timeline)],
    ["Links", app.links.join("  ·  ")],
  ] as const;

  return (
    <dl className="mt-8 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex gap-3 border-b border-edge/60 pb-3">
          <dt className="w-24 shrink-0 text-muted">{label}</dt>
          <dd className="break-all text-white">{value}</dd>
        </div>
      ))}
      {app.notes && (
        <div className="flex gap-3 border-b border-edge/60 pb-3 sm:col-span-2">
          <dt className="w-24 shrink-0 text-muted">In your words</dt>
          <dd className="text-white">{app.notes}</dd>
        </div>
      )}
    </dl>
  );
}

export function SourceNote({ result }: { result: Result }) {
  return (
    <p data-testid="result-source" className="mt-6 text-xs text-muted/80">
      {result.source === "ai"
        ? "Qualified with live AI, called from your browser with your own key."
        : "Qualified with the built-in scorer — no API key needed, and the same three outputs either way."}
    </p>
  );
}

export function summaryText(app: Application, result: Result): string {
  const path = recommendation(result.recommendedPathId);
  return [
    `${content.profile.name} — application summary`,
    `Artist: ${app.artistName}`,
    `Here for: ${labelFor(content.intents, app.intent)}`,
    `Project: ${labelFor(content.projectTypes, app.projectType)}`,
    `Budget: ${labelFor(content.budgetBands, app.budgetBand)}`,
    `Timeline: ${labelFor(content.timelines, app.timeline)}`,
    `Links: ${app.links.join(", ")}`,
    "",
    `Tier: ${result.tier}`,
    `Reply: ${result.reply}`,
    `Recommended next: ${path.label} (${path.href})`,
  ].join("\n");
}
