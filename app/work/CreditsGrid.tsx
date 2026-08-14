"use client";

import { useMemo, useState } from "react";
import { artworkStyle, content, roles } from "@/lib/content";

export function CreditsGrid() {
  const [role, setRole] = useState<string>("All");

  const visible = useMemo(
    () => (role === "All" ? content.credits : content.credits.filter((c) => c.role === role)),
    [role],
  );

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter credits by role">
        {["All", ...roles].map((option) => (
          <button
            key={option}
            type="button"
            data-testid={`role-chip-${option}`}
            aria-pressed={role === option}
            onClick={() => setRole(option)}
            className={`chip ${role === option ? "chip-active" : ""}`}
          >
            {option}
            <span className="ml-2 text-xs text-muted/70">
              {option === "All"
                ? content.credits.length
                : content.credits.filter((c) => c.role === option).length}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((credit) => (
          <article
            key={credit.id}
            data-testid="credit-card"
            data-credit={credit.id}
            className="panel animate-rise overflow-hidden"
          >
            <div
              data-testid={`credit-${credit.id}`}
              className="flex h-full flex-col"
            >
              <div
                className="flex aspect-[16/10] items-end p-5"
                style={artworkStyle(credit.artwork)}
              >
                <span className="font-display text-2xl text-white/90 drop-shadow">
                  {credit.track}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <p className="text-base text-white">{credit.artist}</p>
                  <p className="mt-1 text-sm text-muted">{credit.track}</p>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full border border-gold/30 bg-gold/5 px-3 py-1 text-gold">
                    {credit.role}
                  </span>
                  <span className="text-muted">{credit.year}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {visible.length === 0 && (
        <p className="mt-10 text-sm text-muted">Nothing filed under that role yet.</p>
      )}
    </>
  );
}
