#!/usr/bin/env bash
# Scope for owner-approved commerce release; historical effect tests remain in Git.
set -euo pipefail
reports=${1:?Absolute evidence directory required}
[[ $reports == /* ]] || { echo 'Absolute report path required' >&2; exit 2; }
mkdir -p "$reports"
export E2E_REPORT="$reports/commerce-e2e.json"
# Retained direct-route behaviors: test their original contracts as well as commerce.
# The retired ASCII/Frontier routes, old home hero and old live gallery are replaced
# with explicit retirement and no-legacy-render assertions in commerce-discovery.
CLEAN_CLONE=1 STUDIO_LIVE_PREVIEW_REAL=1 pnpm exec playwright test \
  tests/e2e/commerce-discovery.spec.ts tests/e2e/studio-live-preview.spec.ts \
  tests/e2e/studio.spec.ts tests/e2e/distribution.spec.ts tests/e2e/bento-live.spec.ts \
  tests/e2e/design-dna.spec.ts tests/e2e/signature-hero.spec.ts \
  tests/e2e/forge-factory-01.spec.ts tests/e2e/magnetic-playground.spec.ts \
  tests/e2e/text-playgrounds.spec.ts tests/e2e/material-routes.spec.ts \
  tests/e2e/material-integration.spec.ts --reporter=line --workers=1
# Consolidation includes old hero/ASCII tests; retain actual Digital Wake checks.
CLEAN_CLONE=1 E2E_REPORT="$reports/retained-digital-wake-e2e.json" pnpm exec playwright test tests/e2e/consolidation.spec.ts \
  --grep 'Digital Wake is usable|provisioned Digital Wake|browser-local file selection|reduced motion pauses media' --reporter=line --workers=1
bash ops/deploy/check.sh
pnpm test:distribution
# No public media required. The same strict HTTP/browser suites used by staging
# and edge attestation also run against the production build, without fixtures.
port=${COMMERCE_CHECK_PORT:-3373}
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port "$port" > "$reports/commerce-server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true' EXIT
export SEO_BASE_URL="http://127.0.0.1:$port"
node --input-type=module <<'READY'
for(let n=0;;n++){if(await fetch(process.env.SEO_BASE_URL).then(r=>r.ok).catch(()=>false))break;if(n>150)throw new Error('Production build did not start');await new Promise(r=>setTimeout(r,200));}
READY
node ops/deploy/smoke-http.mjs --base-url "$SEO_BASE_URL" --media commerce-no-ascii --report "$reports/commerce-http.json"
node ops/deploy/smoke-browser.mjs --base-url "$SEO_BASE_URL" --media commerce-no-ascii --report "$reports/commerce-browser.json"
A11Y_REPORT="$reports/digital-wake-accessibility.json" node tests/launch/digital-wake-accessibility.mjs
node ops/deploy/check-public-assets.mjs
