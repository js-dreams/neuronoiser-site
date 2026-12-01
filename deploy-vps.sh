#!/usr/bin/env bash
# Update neuronoiser on the VPS: pull latest source + rebuild. nginx serves dist/ directly,
# so a rebuild is the whole deploy — no service restart needed. Run as danny (no sudo).
set -euo pipefail
cd "$(dirname "$0")"
git pull --ff-only
npm ci
# the build snapshots the home page with Playwright (scripts/prerender.cjs); without it the page ships empty of text
NODE_PATH=/home/danny/tools/headless-browser/node_modules npm run build
echo "✓ neuronoiser rebuilt → dist/"
