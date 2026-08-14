import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "The Studio — TAPS" };

export default function StudioPage() {
  return (
    <div className="shell pt-16">
      <p className="eyebrow">The room</p>
      <h1 className="font-display mt-3 text-4xl sm:text-5xl">
        Book a day. Leave with something you'd release.
      </h1>
      <p className="mt-5 max-w-2xl text-muted">
        Three ways to work, London or Atlanta. Rates below are the starting point — the application
        decides which one actually fits, and I'd rather tell you that before you pay for a day.
      </p>

      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {content.sessionTypes.map((session) => (
          <section
            key={session.id}
            id={session.id}
            data-testid={`session-type-${session.id}`}
            className="panel animate-rise flex flex-col justify-between gap-6 p-7 scroll-mt-24"
          >
            <div>
              <h2 className="font-display text-2xl">{session.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{session.blurb}</p>
              <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted/80">
                {session.detail}
              </p>
            </div>
            <p className="text-gold">{session.priceLabel}</p>
          </section>
        ))}
      </div>

      <div className="panel mt-10 flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-2xl">Apply for a session</p>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Three steps. You get a tier, a straight answer in my own words, and the one next move
            I'd make in your position — before anyone books anything.
          </p>
        </div>
        <Link
          href="/apply?intent=studio-session"
          data-testid="studio-apply-cta"
          className="btn-primary shrink-0"
        >
          Apply for a session
        </Link>
      </div>

      <p className="mt-6 text-xs text-muted/70">
        Placeholder rates for the demo. Availability, deposits and calendars are out of scope here.
      </p>
    </div>
  );
}
