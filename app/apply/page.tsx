import type { Metadata } from "next";
import Link from "next/link";
import { ApplyForm } from "./ApplyForm";
import { startOver } from "./actions";
import { RecommendedPath, SourceNote, TierBadge } from "@/components/ResultCard";
import { content, labelFor } from "@/lib/content";
import { readApplication } from "@/lib/state";

export const metadata: Metadata = { title: "Apply — TAPS" };

// The cookie is read on every render, so this page can never be prerendered
// with an empty state baked in.
export const dynamic = "force-dynamic";

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = typeof params.intent === "string" ? params.intent : null;
  const intent = content.intents.some((i) => i.id === requested) ? requested : null;

  // Arriving with an explicit intent (from Home or /studio) always opens a fresh
  // form; a bare /apply hands back whatever this visitor last submitted.
  const saved = intent ? null : await readApplication();

  if (saved) {
    const { payload, encoded } = saved;
    return (
      <div className="shell max-w-3xl pt-16">
        <p className="eyebrow">Picking up where you left off</p>
        <h1 className="font-display mt-3 text-4xl">
          You already applied, {payload.a.artistName}.
        </h1>

        <section data-testid="restored-result" className="panel animate-rise mt-8 p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TierBadge tier={payload.r.tier} />
            <p className="text-sm text-muted">
              {payload.a.artistName} · {labelFor(content.projectTypes, payload.a.projectType)} ·{" "}
              {labelFor(content.budgetBands, payload.a.budgetBand)}
            </p>
          </div>
          <p className="mt-6 text-lg leading-relaxed text-white">{payload.r.reply}</p>
          <SourceNote result={payload.r} />
          <Link
            href={`/apply/result?d=${encoded}`}
            className="mt-6 inline-block text-sm text-gold hover:underline"
          >
            Open the full result →
          </Link>
        </section>

        <RecommendedPath id={payload.r.recommendedPathId} />

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <form action={startOver}>
            <button type="submit" data-testid="start-over" className="btn-ghost">
              Start over
            </button>
          </form>
          <p className="text-sm text-muted">
            Kept in a cookie on this device only — clear it and the form comes back blank.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="shell max-w-3xl pt-16">
      <p className="eyebrow">Application</p>
      <h1 className="font-display mt-3 text-4xl sm:text-5xl">
        Three steps, and a real answer at the end.
      </h1>
      <p className="mt-5 text-muted">
        I read every one of these. Answering honestly about budget and timing gets you a better
        answer than guessing what I want to hear.
      </p>

      <ApplyForm initialIntent={intent ?? content.intents[0].id} />
    </div>
  );
}
