#!/usr/bin/env bash
# Scans every file git would track (committed or new, skipping ignored ones), then the history.
set -euo pipefail
git ls-files -co --exclude-standard -z | xargs -0 cat | gitleaks stdin --no-banner --redact
gitleaks git --no-banner --redact .
