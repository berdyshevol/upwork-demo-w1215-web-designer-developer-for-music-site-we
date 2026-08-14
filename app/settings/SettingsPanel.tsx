"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  PROVIDERS,
  clearByok,
  modelsFor,
  providerLabel,
  readByok,
  writeByok,
  type ByokSettings,
} from "@/lib/byok";

export function SettingsPanel() {
  const [provider, setProvider] = useState<string>(PROVIDERS[0].id);
  const [model, setModel] = useState<string>(PROVIDERS[0].models[0]);
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState<ByokSettings | null>(null);

  useEffect(() => {
    const stored = readByok();
    if (!stored) return;
    setSaved(stored);
    setProvider(stored.provider);
    setModel(stored.model);
    setApiKey(stored.apiKey);
  }, []);

  function onProviderChange(next: string) {
    setProvider(next);
    setModel(modelsFor(next)[0] ?? "");
  }

  function onSave() {
    const settings = { provider, apiKey: apiKey.trim(), model };
    if (!settings.apiKey) return;
    writeByok(settings);
    setSaved(settings);
  }

  function onClear() {
    clearByok();
    setSaved(null);
    setApiKey("");
    onProviderChange(PROVIDERS[0].id);
  }

  return (
    <div className="panel mt-10 space-y-7 p-8">
      <p
        data-testid="byok-status"
        className={`rounded-xl border px-4 py-3 text-sm ${
          saved ? "border-gold/40 bg-gold/5 text-gold" : "border-edge bg-white/5 text-muted"
        }`}
      >
        {saved
          ? `Live AI enabled — ${providerLabel(saved.provider)} · ${saved.model}`
          : "Mock mode — no key saved. Applications are qualified by the built-in scorer."}
      </p>

      <div>
        <label htmlFor="provider" className="eyebrow">
          Provider
        </label>
        <select
          id="provider"
          data-testid="provider-select"
          className="field mt-3"
          value={provider}
          onChange={(e) => onProviderChange(e.target.value)}
        >
          {PROVIDERS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="apikey" className="eyebrow">
          {providerLabel(provider)} API key
        </label>
        <input
          id="apikey"
          type="password"
          data-testid="apikey-input"
          aria-label={`${providerLabel(provider)} API key`}
          className="field mt-3"
          placeholder="Paste your key — it stays in this browser"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="model" className="eyebrow">
          Model
        </label>
        <select
          id="model"
          data-testid="model-select"
          className="field mt-3"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        >
          {modelsFor(provider).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" data-testid="save-byok" className="btn-primary" onClick={onSave}>
          Save key
        </button>
        <button type="button" data-testid="clear-byok" className="btn-ghost" onClick={onClear}>
          Clear
        </button>
        <Link href="/apply" className="btn-ghost">
          Back to the application
        </Link>
      </div>

      <p className="text-xs text-muted/80">
        This demo ships with no server-side key and no API key environment variable. If a call to
        your provider fails for any reason, the application still returns a tier, a reply and a
        recommendation from the built-in scorer.
      </p>
    </div>
  );
}
