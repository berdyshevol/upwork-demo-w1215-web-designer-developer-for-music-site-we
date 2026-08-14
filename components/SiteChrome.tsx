import Link from "next/link";
import { content } from "@/lib/content";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/studio", label: "Studio" },
  { href: "/apply", label: "Apply" },
  { href: "/settings", label: "Settings" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-edge/70 bg-ink/80 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" className="font-display text-lg tracking-[0.2em] text-white">
          {content.profile.name}
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-testid={`nav-${item.label.toLowerCase()}`}
              className="rounded-full px-3 py-2 text-muted transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-edge/70 py-12">
      <div className="shell flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-2xl">{content.profile.name}</p>
          <p className="mt-2 max-w-md text-sm text-muted">{content.profile.bioLine}</p>
          <p className="mt-2 text-sm text-muted">{content.profile.location}</p>
        </div>
        <ul className="flex flex-wrap gap-4 text-sm">
          {content.profile.socials.map((social) => (
            <li key={social.id}>
              <a
                href={social.href}
                data-testid={`social-${social.id}`}
                target="_blank"
                rel="noreferrer"
                className="text-muted transition-colors hover:text-gold"
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="shell mt-8 text-xs text-muted/70">
        Demo build. Copy, credits and links come from one file:{" "}
        <code className="text-muted">content/site.json</code>.
      </div>
    </footer>
  );
}
