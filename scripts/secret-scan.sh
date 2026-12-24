#!/usr/bin/env bash
# Scans every file git would track (committed or new, skipping ignored ones), then the history.
set -euo pipefail
git ls-files -co --exclude-standard -z |
  while IFS= read -r -d '' file; do [ ! -f "$file" ] || cat "$file"; done |
  gitleaks stdin --no-banner --redact
gitleaks git --no-banner --redact .
