"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveApplication } from "./actions";
import { BYOK_HINT, providerLabel, readByok } from "@/lib/byok";
import { content, labelFor } from "@/lib/content";
import { encodePayload } from "@/lib/encode";
import { qualify } from "@/lib/qualify";
import { applicationSchema } from "@/lib/schema";

const STEPS = [
  { title: "Who you are", blurb: "Name and what you're bringing." },
  { title: "Shape of it", blurb: "Budget and timing, honestly." },
  { title: "Let me hear it", blurb: "Links, and anything a form can't hold." },
];

interface Draft {
  intent: string;
  artistName: string;
  projectType: string;
  budgetBand: string;
  timeline: string;
  links: string[];
  notes: string;
}

/**
 * A radio that fills its own chip. The input has to be the click target rather
 * than a visually-hidden sibling: a zero-size input under a label is
 * unreachable by pointer, which breaks both automation and touch accuracy.
 */
function OptionChip({
  name,
  option,
  checked,
  onSelect,
  testId,
}: {
  name: string;
  option: { id: string; label: string };
  checked: boolean;
  onSelect: () => void;
  testId: string;
}) {
  return (
    <label className={`chip relative cursor-pointer ${checked ? "chip-active" : ""}`}>
      <input
        type="radio"
        name={name}
        data-testid={testId}
        checked={checked}
        onChange={onSelect}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none opacity-0"
      />
      {option.label}
    </label>
  );
}

function fieldsFor(step: number): (keyof Draft)[] {
  if (step === 0) return ["intent", "artistName", "projectType"];
  if (step === 1) return ["budgetBand", "timeline"];
  return ["links", "notes"];
}

export function ApplyForm({ initialIntent }: { initialIntent: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [keyState, setKeyState] = useState<"unknown" | "none" | string>("unknown");
  const [draft, setDraft] = useState<Draft>({
    intent: initialIntent,
    artistName: "",
    projectType: "",
    budgetBand: "",
    timeline: "",
    links: [""],
    notes: "",
  });

  useEffect(() => {
    const byok = readByok();
    setKeyState(byok ? byok.provider : "none");
  }, []);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors([]);
  };

  const candidate = () => ({
    ...draft,
    links: draft.links.map((l) => l.trim()).filter(Boolean),
  });

  function validate(upTo: number): boolean {
    const parsed = applicationSchema.safeParse(candidate());
    if (parsed.success) return true;

    const watched = new Set(fieldsFor(upTo));
    const messages = parsed.error.issues
      .filter((issue) => watched.has(issue.path[0] as keyof Draft))
      .map((issue) => issue.message);

    if (messages.length === 0) return true;
    setErrors(Array.from(new Set(messages)));
    return false;
  }

  async function submit() {
    if (!validate(2)) return;
    const parsed = applicationSchema.safeParse(candidate());
    if (!parsed.success) return;

    setBusy(true);
    try {
      const result = await qualify(parsed.data);
      const encoded = encodePayload({ a: parsed.data, r: result });
      // The cookie is what makes this visitor's result survive a return visit;
      // the URL is what makes it shareable. Neither lives on the server.
      await saveApplication(encoded);
      router.push(`/apply/result?d=${encoded}`);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: React.SyntheticEvent) {
    event.preventDefault();
    if (step < 2) {
      if (validate(step)) setStep(step + 1);
      return;
    }
    void submit();
  }

  return (
    <form data-testid="apply-form" onSubmit={onSubmit} noValidate className="mt-10">
      <div className="flex items-center justify-between gap-4">
        <p data-testid="step-indicator" className="eyebrow">
          Step {step + 1} of 3 — {STEPS[step].title}
        </p>
        <div className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <span
              key={s.title}
              className={`h-1 w-10 rounded-full transition-colors ${i <= step ? "bg-gold" : "bg-edge"}`}
            />
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">{STEPS[step].blurb}</p>

      <div key={step} className="panel animate-rise mt-6 space-y-7 p-7">
        {step === 0 && (
          <>
            <fieldset>
              <legend className="eyebrow">What you're here for</legend>
              <p data-testid="selected-intent" className="mt-2 text-sm text-white">
                {labelFor(content.intents, draft.intent)}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {content.intents.map((intent) => (
                  <OptionChip
                    key={intent.id}
                    name="intent"
                    option={intent}
                    testId={`intent-${intent.id}`}
                    checked={draft.intent === intent.id}
                    onSelect={() => set("intent", intent.id)}
                  />
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="artistName" className="eyebrow">
                Artist or project name
              </label>
              <input
                id="artistName"
                name="artistName"
                data-testid="field-artistName"
                className="field mt-3"
                placeholder="The name on the release"
                value={draft.artistName}
                onChange={(e) => set("artistName", e.target.value)}
              />
            </div>

            <fieldset>
              <legend className="eyebrow">What are we making</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {content.projectTypes.map((option) => (
                  <OptionChip
                    key={option.id}
                    name="projectType"
                    option={option}
                    testId={`projectType-${option.id}`}
                    checked={draft.projectType === option.id}
                    onSelect={() => set("projectType", option.id)}
                  />
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 1 && (
          <>
            <fieldset>
              <legend className="eyebrow">Budget for this project</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {content.budgetBands.map((option) => (
                  <OptionChip
                    key={option.id}
                    name="budgetBand"
                    option={option}
                    testId={`budget-${option.id}`}
                    checked={draft.budgetBand === option.id}
                    onSelect={() => set("budgetBand", option.id)}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="eyebrow">When do you want to be in the room</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {content.timelines.map((option) => (
                  <OptionChip
                    key={option.id}
                    name="timeline"
                    option={option}
                    testId={`timeline-${option.id}`}
                    checked={draft.timeline === option.id}
                    onSelect={() => set("timeline", option.id)}
                  />
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset>
              <legend className="eyebrow">Links — Spotify, SoundCloud, a private stream</legend>
              <div className="mt-4 space-y-3">
                {draft.links.map((link, i) => (
                  <input
                    key={i}
                    name={`link-${i}`}
                    data-testid={`field-link-${i}`}
                    className="field"
                    placeholder="https://"
                    value={link}
                    onChange={(e) =>
                      set(
                        "links",
                        draft.links.map((l, j) => (j === i ? e.target.value : l)),
                      )
                    }
                  />
                ))}
              </div>
              {draft.links.length < 4 && (
                <button
                  type="button"
                  data-testid="add-link"
                  onClick={() => set("links", [...draft.links, ""])}
                  className="mt-3 text-sm text-gold hover:underline"
                >
                  + Add another link
                </button>
              )}
            </fieldset>

            <div>
              <label htmlFor="notes" className="eyebrow">
                Anything a form can't hold
              </label>
              <textarea
                id="notes"
                name="notes"
                data-testid="field-notes"
                rows={4}
                maxLength={500}
                className="field mt-3 resize-none"
                placeholder="What's the record, and what's stopping it from being finished?"
                value={draft.notes}
                onChange={(e) => set("notes", e.target.value)}
              />
            </div>
          </>
        )}

        {errors.length > 0 && (
          <p
            data-testid="field-error"
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {errors.join(" ")}
          </p>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        {step > 0 ? (
          <button
            type="button"
            data-testid="prev-step"
            className="btn-ghost"
            onClick={() => {
              setErrors([]);
              setStep(step - 1);
            }}
          >
            Back
          </button>
        ) : (
          <span />
        )}

        {step < 2 ? (
          <button type="button" data-testid="next-step" className="btn-primary" onClick={onSubmit}>
            Continue
          </button>
        ) : (
          <button
            type="submit"
            data-testid="submit-application"
            className="btn-primary"
            disabled={busy}
          >
            {busy ? "Reading your application…" : "Send it"}
          </button>
        )}
      </div>

      {keyState === "none" && (
        <p data-testid="byok-hint" className="mt-6 text-sm text-muted">
          {BYOK_HINT}{" "}
          <Link href="/settings" className="text-gold hover:underline">
            Open Settings
          </Link>
          . Without one, the built-in scorer answers instead — same tier, same reply, same
          recommendation, no key required.
        </p>
      )}
      {keyState !== "none" && keyState !== "unknown" && (
        <p className="mt-6 text-sm text-muted">
          Live AI on, via {providerLabel(keyState)} — called from your browser with your key, never
          from this server.
        </p>
      )}
    </form>
  );
}
