# Third-party notices

Owner-authored application/effect code is MIT **except components that carry their own notice**. The pre-existing Signature Hero composition and its Living Type source are outside the MIT release and need an explicit owner rights/licence decision (`components/signature-hero/LICENSE.txt`, `components/signature-hero/THIRD_PARTY_NOTICES.md`); they remain in this public tree only because they were already public at the base commit. Source media is **not** included under the MIT licence. Owner-authored brand/case figures are display-only and original public placeholders are MIT; see `docs/public/ASSET_LICENSES.md`.

- React / React DOM: MIT. Next.js: MIT. Fontsource fonts: SIL OFL 1.1 (Space Grotesk, Instrument Serif, Space Mono), self-hosted through packages.
- The preserved lockfile also contains Motion (MIT), Paper Shaders (Apache-2.0), server-only (MIT), Zod (MIT). Motion is not imported by this app. Paper Shaders is imported only by the pre-existing Signature Hero Living Type component (`@paper-design/shaders-react@0.0.82`); Apache-2.0 notices are retained in `components/signature-hero/licenses/` and its third-party notice. Existing notice texts remain in `third_party/` and `components/signature-hero/`.
- TypeScript / Playwright: Apache-2.0. Vitest / ESLint / tsx / fflate: MIT; development tools. Package distributions carry their licence texts.
- Next.js may install sharp (Apache-2.0) and optional libvips (LGPL-3.0-or-later); these renderers do not import them.
- No third-party video, poster, stock screenshot, source-color sidecar or mask data is committed. Owner-authored Studio/theme captures are display-only and excluded from MIT; see `docs/public/ASSET_LICENSES.md`. LOOP30 and Pexels media are provisioned separately, not redistributed in Git; see MEDIA_PROVISIONING.md. No stock substitution is bundled.

Historical unlicensed owner experiments (HoloType, CRT, Pearl, Terminal Rain, registry primitives and composition materials) are excluded from this consolidation.

Pre-existing restricted material: `components/signature-hero/` (Signature Hero + Living Type) and `app/kits/signature-hero/page.tsx` were already public at base `f753eba` despite their owner-review/no-public-distribution notice. This public export does not claim they are MIT or resolve their rights. Their publication/removal is an explicit owner decision and a release blocker.
