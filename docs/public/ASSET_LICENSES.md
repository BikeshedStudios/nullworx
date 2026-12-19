# Public source asset licences and exclusions

This repository is a **sanitized public source export** of the accepted Nullworx site
and the PHOSPHOR 08 public homepage revision. Source code is MIT-licensed **except
components that carry their own notices** (see below and
[`LICENSE`](../../LICENSE)). Media is **not** automatically MIT-licensed. The categories
below are the complete public-source media policy.

## 1. Code — MIT, with pre-existing exceptions

Owner-authored application, component, effect, test and public CI code is released
under the repository [MIT licence](../../LICENSE), retaining the original copyright,
**except code that carries its own licence notice**:

- **`components/signature-hero/`** (Signature Hero composition/presets/UI and Living
  Type) — pre-existing owner-review candidate. Its `LICENSE.txt` states it is outside
  the public MIT release and grants no public distribution/customer licence; its
  third-party notice records that Living Type had no assigned licence at source.
  `AGENTS.md` likewise says not to describe it as MIT. It remains in this tree only
  because it was already public at base `f753eba`; this export does not relicense it.
  Owner decision required (explicit licence or removal/redaction in a separate
  baseline change).
- Any other component or asset with its own LICENSE/NOTICE file keeps that notice.

Third-party packages keep their own licences; see
[`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).

## 2. Owner-authored visual assets — display only

These original visual assets are included so the public site and its tests render as
approved. They are **display-only**: they are excluded from the MIT code licence, no
reuse or redistribution licence is granted, and all rights remain with the owner.
They may not be extracted and reused as stock, templates or separate products.

- `assets/phosphor/brand/wordmark-card.png`
- `assets/phosphor/brand/wordmark-paper.svg`
- `app/studio/assets/frame-fixture.webp`, `nullworx-effects.webp` and
  `sikt-panel.webp` (owner-created case-study figures; no stock photography)
- `app/icon.svg`

No client testimonial, customer logo or third-party campaign image is included in
this set. The storefront names SIGNAL, PRESS and STAPLE and their product concepts
are original demonstration content.

The twelve private theme demo captures (`signal|press|staple` × `home|product|cart|mobile`)
are **not** included: no provenance or redistribution clearance was available. Their
places are taken by the original public placeholders described below.

## 3. Original public placeholders — MIT

These original assets were created for this public export. They contain no private
reference material and are released under the repository MIT terms:

- `assets/phosphor/clarity/roomops-public-schematic.webp` — replaces the owner-private
  RoomOps room render in the public PHOSPHOR 08 revision.
- `app/studio/assets/{signal,press,staple}-{home,product,cart,mobile}-public.webp` —
  original schematic placeholders that replace the twelve private demo captures in
  the Studio surfaces. They are visibly labelled as public placeholders.

## 4. Existing public assets with recorded provenance

- `public/material-wave-a/mineral-study.webp` — original AI-generated raster
  composition with documented source and reuse terms in
  [`docs/material-suite/SOURCE_RIGHTS.md`](../material-suite/SOURCE_RIGHTS.md);
  available for reuse with this repository under its MIT terms.
- `public/tools/fin-editor-012.html` — owner-authored local editing tool, included
  under the repository code terms.
- Fonts — Fontsource packages for Instrument Serif, Space Grotesk and Space Mono,
  SIL Open Font Licence 1.1; no font files are added to `public/`. See
  [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md).

## 5. Media provisioned at runtime — not in this repository

No video, poster, audio or source-color sidecar is committed to this repository.
The accepted production site streams separately provisioned media:

- LOOP30 fish film — owner-recorded direct permission limited to the accepted
  nullworx.space presentation; not redistributed here.
- Pexels aquarium clip (Engin Akyurt / Pexels) — governed by the Pexels License;
  not redistributed here.

Provisioning is documented in [`MEDIA_PROVISIONING.md`](../../MEDIA_PROVISIONING.md).
For the public source, set `NULLWORX_AQUARIUM_ROOT` to the provisioned media
directory; without it the routes fail closed with the built-in fallbacks. The
public operations build does not depend on private absolute defaults.

## 6. Excluded from the public source

- The owner-private RoomOps room render is **not** included.
  Its place is taken by the public schematic above.
- The twelve private theme demo captures
  (`app/studio/assets/{signal,press,staple}-{home,product,cart,mobile}.webp`) and their
  obsolete `public/media/themes/*` counterparts are **not** included. Their rights
  could not be established from the repository record; placeholders replace them.
- No private research protocols, comprehension-test material, internal commercial
  validation drafts, **pilot** payment/gate schedules, **pilot** sample thresholds or
  negotiation parameters are included. The public homepage retains its approved
  public-display evidence ledger and synthetic research values (for example the
  1.84/0.42/1.60 interval model and n=8/24 readouts) because those are part of the
  approved public page; the underlying research documents, protocols, dossiers and
  evidence paths are excluded. Owner confirmation of that public-display decision is
  requested.
- No private Git history, private evidence directories, local workstation paths,
  production controller approval records or new production release automation is
  included. The public branch starts from the previously public GitHub `main`; new
  production release-mode/controller changes and the internal production release
  workflow are omitted from this export. Pre-existing operational files that were
  already public at `main` are left unchanged and are not newly exposed by this
  candidate.

## 7. Publication boundary and pre-existing baselines

Including display-only owner assets, the owner's full name, the public evidence
ledger and pre-existing restricted components in a public repository are publication
decisions that remain subject to explicit owner approval. Until that approval is
recorded, this branch is a **candidate for owner review**, not a published release.

Pre-existing `f753eba` material (old controller/service templates, historical docs
with local paths, loopback endpoints, Signature Hero/Living Type notice) remains in
the baseline unchanged; it is not newly exposed by this export. A separate
owner-approved baseline cleanup would be required to remove it entirely.
