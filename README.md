> **Public source export.** This branch is a sanitized public integration candidate for the accepted Nullworx site and PHOSPHOR 08 homepage revision. See [Public source boundary](docs/public/SOURCE_BOUNDARY.md) for what is included, what is excluded, build/media provisioning, and [asset licences](docs/public/ASSET_LICENSES.md) for the code/media licence map. Publication boundary approved; sanitized source is published on GitHub `main`. This source does not deploy or control the production server.

# nullworx.space — public source

[nullworx.space](https://nullworx.space) is the brand of **Bikeshed Studios**. The accepted public site leads with the Shopify studio portfolio (`/studio`) and includes the operational-research homepage under `NULLWORX_SITE=operations`. The UI Forge effects and installation material remain below for the retained routes.

The public source export is sanitized for GitHub; see the note above and [Public source boundary](docs/public/SOURCE_BOUNDARY.md). The private production candidate is preserved separately and is not this branch.

![UI Forge at nullworx.space: typography and original procedural ASCII waves](docs/images/ui-forge-home.png)

[Live gallery](https://nullworx.space/effects) · [Magnetic Focus](https://nullworx.space/effects/magnetic-focus) · [Installation](docs/MAGNETIC_FOCUS_INSTALL.md) · [Release checks and remaining steps](docs/releases/PUBLIC_DISTRIBUTION_01.md)

## Run the site

Tested with Node **24.20.0** and pnpm **12.15.0**. Dependencies and consumer fixtures have committed lockfiles.

```sh
git clone https://github.com/BikeshedStudios/nullworx.git
cd nullworx
pnpm install --frozen-lockfile
pnpm dev --port 3350
```

Open http://127.0.0.1:3350. For a production build, run `pnpm build` then `pnpm start --port 3350`.

This source includes the deployed polish (`697468992c453c9ca9ed93862f35b3089dc67acb`). The component installation below pins the earlier public registry commit; its three Magnetic Focus files are identical to the deployed polish.

## Install Magnetic Focus

From an initialized React/TypeScript shadcn app with a `components` alias:

```sh
pnpm dlx shadcn@4.23.0 add BikeshedStudios/nullworx/magnetic-focus#4cd0e4b6f8efc95dfd2e4fd2e641c7d194ac378e --yes
curl -fsS https://raw.githubusercontent.com/BikeshedStudios/nullworx/4cd0e4b6f8efc95dfd2e4fd2e641c7d194ac378e/LICENSE -o NULLWORX-LICENSE
```

```tsx
"use client";
import { MagneticFocus } from "@/components/nullworx/magnetic-focus";

export function Action() {
  return <MagneticFocus label="Open field" intensity={0.6} />;
}
```

Requires React and CSS Modules. The registry installs the component, stylesheet and reduced-motion hook together; it needs no Tailwind styles, site fonts or Next.js runtime. Keep the MIT notice with reused source. No npm package is published.

**Public GitHub installation passes in clean Next.js 16.4.3 and Vite 8.3.7 consumers**, using React 19.3.1 and shadcn 4.23.0. Tests cover builds, keyboard/touch/pointer behavior, disabled and paused states, reduced motion and automated accessibility. [Exact commands and limits](docs/MAGNETIC_FOCUS_INSTALL.md).

## Effects and media

The current public commerce-first site retains the effect routes for Magnetic Focus, Glyph Morph, Prism Text, Digital Wake, Ashfall Type, Seam Erosion and Sediment Reveal. ASCII Waves, Refractive Type and Impossible Material were retired from public runtime by the accepted commerce-first decision; historical source and specs remain in Git. Magnetic Focus is the only independently verified registry item. Digital Wake remains an experimental beta outside the public sitemap.

The operational homepage uses provisioned LOOP30/aquarium media when available and its built-in procedural fallback otherwise. No video, mask, sidecar or restricted frame is committed. Selected local video files stay in the browser and are not uploaded. A clean clone builds and displays the fallback without private media; provisioning is documented in [MEDIA_PROVISIONING.md](MEDIA_PROVISIONING.md) and [Public source boundary](docs/public/SOURCE_BOUNDARY.md).

Code is [MIT](LICENSE), retaining the original CipherCuttle copyright, **except components with their own notices** — notably the pre-existing Signature Hero/Living Type in `components/signature-hero/`, which is outside the MIT release and needs an owner rights decision. Font and dependency notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The included generated Sediment raster has [documented reuse permission and provenance](docs/material-suite/SOURCE_RIGHTS.md). The screenshot above shows only the clean site's original procedural content. See [MEDIA_PROVISIONING.md](MEDIA_PROVISIONING.md) for the separate local-media contract and [docs/public/ASSET_LICENSES.md](docs/public/ASSET_LICENSES.md) for the public-source media classification, display-only owner assets and exclusions.

## Verify and test

Current public gates (run with no `NULLWORX_SITE`; they build and test the commerce surface):

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --with-deps
pnpm verify
node scripts/check-public-boundary.mjs
bash ops/deploy/commerce-check.sh "$PWD/../nullworx-commerce-reports"   # pass an absolute report directory
```

`commerce-check.sh` runs the current 55-test browser suite, retained Digital Wake checks, controller/smoke checks, distribution consumers, strict HTTP/browser smoke and accessibility. It installs fixtures/receipts under the report directory; public CI uses `$RUNNER_TEMP`. `test:distribution` installs only from the pinned public GitHub commit, with no local-source fallback. The clean-clone provisioned-media tests skip by accepted design.

Historical suites (`pnpm test:e2e` full selection, `pnpm test:launch`, `pnpm test:distribution:site`, ASCII/Frontier specs, and `PLAYGROUND_01C_RECEIPTS` fixture setup) target routes retired by the commerce-first decision. They are retained in Git for history and are not part of current public CI; see [CI results and root-cause analysis](docs/public/CI_NOTES.md) and [Public source boundary](docs/public/SOURCE_BOUNDARY.md). Do not treat their old expectations (nine effects, twelve sitemap URLs) as current product state.

Use [EFFECT_REGISTRY.md](EFFECT_REGISTRY.md) and [ADDING_AN_EFFECT.md](ADDING_AN_EFFECT.md) for retained effect work.

## Visual Frontier (historical)

Refractive Type (Spectral mass / Split signal) and Impossible Material
(Quicksilver / Folded mineral) were owner-approved public effects before the
commerce-first decision retired their public routes. Their source, variants,
installed tests and publication records remain in Git; `/effects/refractive-type`
and `/effects/impossible-material` now return 404 by design. See
[installation](docs/visual-frontier/INSTALL.md),
[source and asset rights](docs/visual-frontier/SOURCE_RIGHTS.md) and
[publication contracts](docs/visual-frontier/PROMOTION_01.md). The current public
sitemap contains ten canonical URLs, not twelve.
