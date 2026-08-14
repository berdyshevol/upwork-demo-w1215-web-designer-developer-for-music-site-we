import type { Metadata } from "next";
import Link from "next/link";
import { CreditsGrid } from "./CreditsGrid";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Work & Credits — TAPS" };

export default function WorkPage() {
  return (
    <div className="shell pt-16">
      <p className="eyebrow">Selected credits</p>
      <h1 className="font-display mt-3 text-4xl sm:text-5xl">
        What I actually did on each record.
      </h1>
      <p className="mt-5 max-w-2xl text-muted">
        Not a discography dump — {content.credits.length} records where the role is worth stating.
        Filter by what you need doing.
      </p>

      <CreditsGrid />

      <p data-testid="content-note" className="mt-12 max-w-2xl text-sm text-muted">
        Every credit, plaque and link on this site is one entry in{" "}
        <code className="text-white">content/site.json</code>. Change an artist name there and it
        changes here and on the home page marquee — no component touched.{" "}
        <Link href="/apply?intent=studio-session" className="text-gold hover:underline">
          Or start an application →
        </Link>
      </p>
    </div>
  );
}
