import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the workspace root: this project sits inside a directory that has its own
  // lockfile higher up, and Next would otherwise infer that as the root.
  turbopack: { root: path.resolve(".") },
  // The Playwright suite drives the dev server over 127.0.0.1; without this the
  // dev-only cross-origin guard blocks the client chunks and nothing hydrates.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default nextConfig;
