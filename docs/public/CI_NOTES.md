# Public CI notes

## Current gate

`.github/workflows/verify.yml` runs core verification, the public boundary check,
the public-asset allowlist and the current public commerce/smoke gate:

```sh
pnpm verify
node scripts/check-public-boundary.mjs
node ops/deploy/check-public-assets.mjs
pnpm exec playwright install chromium --with-deps
bash ops/deploy/commerce-check.sh "$RUNNER_TEMP/nullworx-commerce"
```

The workflow sets receipt directories under `$RUNNER_TEMP` and checks out full history (`fetch-depth: 0`) so the boundary checker can verify the public commit ancestry. PR runs check out the PR head SHA (`github.event.pull_request.head.sha`) rather than GitHub's synthetic merge ref. The public boundary gate tolerates merge commits only when every non-merge commit in the range is on the allowed owner-author list and the content/media checks pass; private or non-owner commits before the public base are rejected. It contains no private absolute paths and no deployment step.

## Why the old Playwright command was replaced

The historical `pnpm exec playwright test` selection aborted at module load because `PLAYGROUND_01C_RECEIPTS` was not configured. Setting that env alone was not enough: the old ASCII/Frontier specs target routes and a homepage that the accepted commerce-first baseline retired (`/effects/ascii-waves`, Refractive Type, Impossible Material and the old ASCII homepage). WebGL was never the cause: the real ASCII/WebGL tests passed in bundled Chromium and system Chrome when run against a build that still had those routes.

`ops/deploy/commerce-check.sh` is the accepted current suite: 55 browser tests, retained Digital Wake checks, smoke/controller checks, distribution consumers, HTTP/browser smoke and accessibility. Its two clean-clone skips are the accepted provisioned-media tests, not hidden WebGL/Chrome failures; the workflow comment says so explicitly. The historical specs, `test:launch` and `test:distribution:site` remain in Git but are outside current CI.

## Local limitations

- The workflow runs on GitHub's Ubuntu runner with bundled Playwright Chromium. Locally this workstation cannot launch bundled Chromium for the smoke script because its sandbox is unavailable; the smoke script was run with system Chrome locally.
- `STUDIO_LIVE_PREVIEW_REAL=1` in the current suite exercises the public nullworx storefronts; distribution consumers use public npm/GitHub sources. CI therefore needs public network access.
- No automated test proves Safari/Firefox, physical-device or screen-reader behavior.
