import Link from "next/link";
import { artworkStyle, content } from "@/lib/content";

function Marquee() {
  const row = [...content.credits, ...content.credits];
  return (
    <div
      data-testid="marquee"
      className="relative overflow-hidden border-y border-edge/70 py-5"
      aria-label="Selected credits"
    >
      <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
        {row.map((credit, i) => (
          <span
            key={`${credit.id}-${i}`}
            className="flex items-center gap-3 text-sm"
            aria-hidden={i >= content.credits.length}
          >
            <span
              className="h-6 w-6 rounded"
              style={artworkStyle(credit.artwork)}
              aria-hidden="true"
            />
            <span className="text-white">{credit.artist}</span>
            <span className="text-muted">“{credit.track}”</span>
            <span className="text-gold/80">{credit.role}</span>
            <span className="text-muted/60">{credit.year}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="pb-8">
      <section className="shell pt-20 pb-14 sm:pt-28">
        <p className="eyebrow animate-rise">{content.profile.tagline}</p>
        <h1
          data-testid="hero-name"
          className="font-display mt-5 text-6xl leading-[0.9] tracking-tight sm:text-8xl animate-rise"
        >
          {content.profile.name}
        </h1>
        <p
          data-testid="hero-positioning"
          className="mt-7 max-w-2xl text-lg leading-relaxed text-muted animate-rise sm:text-xl"
        >
          {content.profile.positioning}
        </p>

        <ul data-testid="plaques" className="mt-8 flex flex-wrap gap-3">
          {content.profile.plaques.map((plaque) => (
            <li
              key={plaque.id}
              className="rounded-full border border-gold/30 bg-gold/5 px-4 py-2 text-xs text-gold"
            >
              <strong className="font-semibold">{plaque.label}</strong>
              <span className="ml-2 text-muted">{plaque.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <Marquee />

      <section className="shell pt-16">
        <p className="eyebrow">Pick your door</p>
        <h2 className="font-display mt-3 text-3xl sm:text-4xl">
          Four ways in. One of them is yours.
        </h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {content.paths.map((path, i) => {
            const external = path.kind === "external";
            const className =
              "panel group flex flex-col justify-between gap-8 p-7 transition-colors hover:border-gold/50";
            const inner = (
              <>
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-2xl text-white">{path.label}</span>
                    {external && (
                      <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
                        External ↗
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{path.blurb}</p>
                </div>
                <span className="text-sm text-gold transition-transform group-hover:translate-x-1">
                  {i === 0 ? "See the room and rates" : "Go"} →
                </span>
              </>
            );

            return external ? (
              <a
                key={path.id}
                data-testid={`path-card-${path.id}`}
                href={path.href}
                target="_blank"
                rel="noreferrer"
                className={className}
              >
                {inner}
              </a>
            ) : (
              <Link
                key={path.id}
                data-testid={`path-card-${path.id}`}
                href={path.href}
                className={className}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="shell mt-16">
        <div className="panel flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-2xl">Serious about the next record?</p>
            <p className="mt-2 max-w-lg text-sm text-muted">
              Three questions, two minutes. You get a straight answer about where you fit — not a
              contact form that disappears.
            </p>
          </div>
          <Link href="/apply?intent=studio-session" className="btn-primary shrink-0">
            Start an application
          </Link>
        </div>
      </section>
    </div>
  );
}
