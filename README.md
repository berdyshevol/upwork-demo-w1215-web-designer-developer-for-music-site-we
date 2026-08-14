# Taps Music — Conversion Hub

## Live demo

https://upwork-demo-w1215-web-designer-deve.vercel.app


A vertical slice of a music-brand site that does more than list credits: it routes
each visitor to the right path and qualifies serious artists through a short
application that answers them instantly.

## What it demonstrates

- **Four paths, one decision.** The home page hero, credit marquee and four CTAs
  (Book a Session, Work With Me, Join Skool, Explore My Work). "Book a Session"
  reaches the application with the intent pre-selected in two taps on a phone.
- **Content you can edit without a developer.** Every line of copy, all eight
  credits, plaques, session types, social links and form options come from
  `content/site.json`. Change an artist name there and it changes on the home page
  marquee and on `/work` — no component is touched.
- **A filterable credits page.** `/work` filters by role with client-side chips.
- **A three-step application that answers you.** `/apply` validates each step with
  Zod, never reloads the page, and returns a qualification tier
  (Priority / Standard / Not Yet), a two-sentence reply that quotes back what you
  actually typed, and one recommended next path with a live CTA.
- **Two ways to produce that answer.** With no API key, a deterministic scorer
  writes it. With a key saved in Settings, a live model writes it instead — and if
  that call fails for any reason, the scorer answers instead, silently. There is no
  error state and no blank screen either way.
- **A result that belongs to the visitor.** The answers and the verdict are
  base64url-encoded into the `/apply/result` URL, so the link renders identically in
  any browser, and copied into a signed cookie, so returning to `/apply` shows the
  previous result with a "Start over" reset.

## Bring your own key (BYOK)

This demo holds no API key of its own and reads no `*_API_KEY` environment
variable. Everything works without a key — that is the default state.

To use a live model, open `/settings`, choose **Anthropic**, **OpenAI** or
**Google**, paste your own key and pick a model. The key is stored in that
browser's `localStorage` under `byok` and is used for browser → provider calls
through the Vercel AI SDK. It is never sent to this app's server, never logged,
and "Clear" wipes it. Only your own account is ever billed.

## Run locally

```bash
pnpm install
pnpm dev          # http://localhost:3100
```

Tests (Playwright, one `test()` per acceptance criterion):

```bash
pnpm exec playwright install --with-deps chromium   # once
pnpm test
```

The dev server and the test runner use port **3100** rather than 3000, so a suite
run cannot silently attach to some other app already sitting on 3000.

## How state is kept

Nothing a visitor writes is held in server memory. A deployed demo runs on several
serverless instances that share nothing, so a module-level store would lose the
application between the submit and the next page. Visitor writes live in exactly
two places:

- the signed, `httpOnly` `taps_app` cookie — the last result, for the returning
  visitor state (`lib/state.ts`);
- the `/apply/result` query string — base64url-encoded answers and verdict, which
  is what makes a result link shareable and reproducible anywhere (`lib/encode.ts`).

`content/site.json` is read-only seed data and is never mutated at runtime.

## Out of scope

About, DJ/Performance, Skool and Contact pages (those CTAs point at external URLs
or placeholders), a real CMS or admin UI, auth, a database, email or Slack
notification of applications, payments, calendars and booking availability, real
analytics, and final branding, photography or audio hosting. Studio rates are
placeholders.

## Stack

Next.js (App Router) · TypeScript strict · Tailwind CSS · Zod · Vercel AI SDK
(`ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`) · Playwright.
