#!/usr/bin/env bash
# Publishes the Worker. Needs your own Cloudflare login (`login` opens the browser).
# wrangler is run on demand, not added to the project: one of its parts is LGPL-licensed
# (Gerson approved this on 2026-12-25).
#   bash scripts/deploy-worker.sh login
#   bash scripts/deploy-worker.sh deploy
#   bash scripts/deploy-worker.sh secret put DEEPL_API_KEY   # paste the key at the prompt
set -euo pipefail
cd "$(dirname "$0")/../worker"
exec npx --yes wrangler@4.177.0 "$@"
