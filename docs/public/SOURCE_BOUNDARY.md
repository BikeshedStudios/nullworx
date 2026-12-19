# Public source boundary and build notes

This branch is a **sanitized public integration candidate** for the accepted Nullworx
site and the PHOSPHOR 08 homepage revision. It descends directly from the previously
public GitHub `main` and does not include the private development history that
produced the production release.

## What this export contains

- The accepted commerce-first site and Studio portfolio code.
- The PHOSPHOR 08 public homepage revision (problem-first proposition, one synthetic
  operational scenario, evidence ledger, public funded-pilot proposition and the
  accessible mailto brief builder).
- Public tests, fixtures and CI configuration.
- Public-safe test and smoke tooling for the current commerce suite; new production
  release-mode/controller automation and the internal production release workflow
  are omitted from this export.

## What this export omits

- The owner-private RoomOps room render and the twelve private Studio theme demo
  captures. Clearly labelled original public placeholders are used instead; see
  [`ASSET_LICENSES.md`](ASSET_LICENSES.md).
- Private research documents, comprehension-test protocol, internal evidence paths
  and private commercial-validation material.
- Detailed pilot mechanics: payment gates, durations, **pilot** sample thresholds,
  negotiation strategy and draft commitments. Public copy retains only the
  funded-pilot proposition; scope and evidence limits are agreed in writing. The
  public synthetic scenario's own displayed research values (1.84/0.42/1.60,
  n=8/24) remain as approved public website content; underlying research documents
  and protocols are excluded.
- Unpublished Git history (the private release commits are not ancestors of this
  branch).

## Build and test

Prerequisites: Node 24.20.0, pnpm 12.15.0, Linux x64.

```sh
pnpm install --frozen-lockfile
pnpm verify                 # lint, typecheck, validators, unit tests, commerce build, secret scan
```

The default build is the commerce homepage. The operational research homepage is
built with:

```sh
NULLWORX_SITE=operations pnpm build
```

Do not set `NULLWORX_SITE` for the default test suite. `pnpm verify` builds and tests
the commerce surface; the public CI runs the current commerce/discovery/studio browser
suite plus the retained digital-wake checks and the strict HTTP/browser smoke. The old
ASCII playground/release specs target routes retired by the accepted commerce-first
baseline and are kept as historical tests, not part of the current CI selection.

Browser tests use the already-installed dependencies. Public CI installs Playwright
Chromium and creates all ephemeral fixture/receipt directories under `$RUNNER_TEMP`;
no test requires a private workstation path or unpublished evidence directory.

## Media provisioning

No video or poster media is committed. The public site uses procedural/fallback
presentation when media is absent.

- Aquarium media: set `NULLWORX_AQUARIUM_ROOT` to a directory containing the cleared
  files listed in the app media route; without it the media route returns 404.
- LOOP30 film: the accepted production presentation uses a separately provisioned
  stream behind the reviewed media configuration. It is not part of this repository
  and must not be added to `public/`. For a local operations build, set
  `NULLWORX_MEDIA_ORIGIN` to the loopback media listener (for example
  `http://127.0.0.1:3403`); without it the rewrite is disabled and the built-in
  fallback is shown.

See [`MEDIA_PROVISIONING.md`](../../MEDIA_PROVISIONING.md) and
[`ASSET_LICENSES.md`](ASSET_LICENSES.md).

## Licence map

- Code: MIT (`LICENSE`), **except components with their own notices** — notably the
  pre-existing Signature Hero/Living Type (`components/signature-hero/LICENSE.txt`),
  which is not MIT and needs an owner rights decision.
- Third-party dependencies and fonts: [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).
- Owner-authored brand/studio captures: display only, excluded from MIT
  (`ASSET_LICENSES.md` §2).
- Original public RoomOps schematic: MIT (`ASSET_LICENSES.md` §3).
- Existing approved public assets: recorded provenance in
  [`docs/material-suite/SOURCE_RIGHTS.md`](../material-suite/SOURCE_RIGHTS.md).

This sanitized source was approved for the public publication boundary and pushed to GitHub `main` on 2026-12-20. Production deployment is handled separately through the owner-controlled release process; this branch contains no deployment workflow or credentials.
