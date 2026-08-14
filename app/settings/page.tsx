import type { Metadata } from "next";
import { SettingsPanel } from "./SettingsPanel";

export const metadata: Metadata = { title: "Settings — TAPS" };

export default function SettingsPage() {
  return (
    <div className="shell max-w-2xl pt-16">
      <p className="eyebrow">Bring your own key</p>
      <h1 className="font-display mt-3 text-4xl">Your key, your bill, your browser.</h1>
      <p className="mt-5 text-muted">
        The application flow works with no key at all — a deterministic scorer produces the same
        three outputs. Add a key and the qualification is written by a live model instead, called
        straight from this browser to your provider. The key is stored only in this browser's
        localStorage; it never reaches this app's server and is never logged.
      </p>

      <SettingsPanel />
    </div>
  );
}
