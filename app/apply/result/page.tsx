import type { Metadata } from "next";
import Link from "next/link";
import { CopySummary } from "./CopySummary";
import {
  AnswerList,
  RecommendedPath,
  SourceNote,
  TierBadge,
  summaryText,
} from "@/components/ResultCard";
import { decodePayload } from "@/lib/encode";

export const metadata: Metadata = { title: "Your result — TAPS" };

// Everything this page needs is in the query string, so it renders the same on
// any instance and in any browser — there is no server state to miss.
export const dynamic = "force-dynamic";

const TIER_LINE: Record<string, string> = {
  Priority: "You're in the priority lane.",
  Standard: "There's a real project here.",
  "Not Yet": "Not yet — and that's a timing call.",
};

export default async function ResultPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const payload = decodePayload(typeof params.d === "string" ? params.d : null);

  if (!payload) {
    return (
      <div className="shell max-w-3xl pt-24">
        <p className="eyebrow">Nothing to show</p>
        <h1 className="font-display mt-3 text-4xl">That result link is incomplete.</h1>
        <p className="mt-5 text-muted">
          Results live entirely in the link, so a truncated one can't be rebuilt. Sending a fresh
          application takes about two minutes.
        </p>
        <Link href="/apply" className="btn-primary mt-8">
          Start an application
        </Link>
      </div>
    );
  }

  const { a: app, r: result } = payload;

  return (
    <div className="shell max-w-3xl pt-16">
      <p className="eyebrow">Your result</p>
      <h1 className="font-display mt-3 text-4xl sm:text-5xl">{TIER_LINE[result.tier]}</h1>

      <div className="panel animate-rise mt-8 p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TierBadge tier={result.tier} />
          <p className="text-sm text-muted">{app.artistName}</p>
        </div>
        <p data-testid="reply" className="mt-6 text-lg leading-relaxed text-white">
          {result.reply}
        </p>
        <SourceNote result={result} />
      </div>

      <RecommendedPath id={result.recommendedPathId} />

      <AnswerList app={app} />

      <CopySummary summary={summaryText(app, result)} />

      <p className="mt-10 text-sm text-muted">
        This whole page is encoded in its own URL — send it to anyone and they'll see exactly this.{" "}
        <Link href="/apply" className="text-gold hover:underline">
          Back to your application
        </Link>
      </p>
    </div>
  );
}
