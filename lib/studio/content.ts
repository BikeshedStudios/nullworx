/**
 * Studio portfolio 01 — typed commercial content.
 *
 * Every factual row here is bound to an internal review receipt. Internal
 * products are labelled as such; no client testimonial, metric or logo is
 * invented.
 */

export type CaseStudyTone = "live" | "frozen";

export interface ServiceRecord {
  readonly id: string;
  readonly kicker: string;
  readonly title: string;
  readonly summary: string;
  readonly deliverables: readonly string[];
  readonly boundary: string;
}

export interface EvidenceRecord {
  readonly label: string;
  readonly value: string;
}

export type CaseStudyFigureAsset = "siktPanel" | "nullworxEffects" | "frameFixture";

export const CASE_FIGURE_FILE: Record<CaseStudyFigureAsset, string> = {
  siktPanel: "app/studio/assets/sikt-panel.webp",
  nullworxEffects: "app/studio/assets/nullworx-effects.webp",
  frameFixture: "app/studio/assets/frame-fixture.webp",
};

export interface CaseStudyFigure {
  readonly asset: CaseStudyFigureAsset;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly caption: string;
  /** Taller-than-wide figures get the matted portrait frame. */
  readonly portrait?: boolean;
}

export interface CaseStudy {
  readonly id: string;
  readonly kicker: string;
  readonly status: string;
  readonly tone: CaseStudyTone;
  readonly title: string;
  readonly titleAccent: string;
  readonly summary: string;
  readonly evidence: readonly EvidenceRecord[];
  readonly limits: string;
  readonly figure: CaseStudyFigure;
  readonly link?: { readonly href: string; readonly label: string };
}

export const STUDIO_CONTACT = {
  email: "support@nullworx.space",
} as const;

export function briefMailto(topic = "website project"): string {
  return `mailto:${STUDIO_CONTACT.email}?subject=${encodeURIComponent(`Bounded brief — ${topic}`)}`;
}

export const HERO = {
  eyebrow: "BIKESHED STUDIOS / SHOPIFY THEMES & INTERFACE WORK",
  title: ["Three storefronts.", "Built to ship."],
  lede:
    "SIGNAL, PRESS and STAPLE are three independent Shopify themes: original Liquid, JSON sections, native cart and checkout paths, and motion that stops when the visitor asks it to. A planned $99 introductory price, one production store per licence. Sales open only after native qualification.",
  cta: "Explore the themes",
  secondary: "Read the evidence",
  note: "No app dependency. No demo photography in the ZIP. Native qualification in progress.",
} as const;

export const BASELINE = [
  {
    label: "Themes",
    value: "Audio hardware, print-led apparel and specialty pantry. One native commerce core, three compositions.",
  },
  {
    label: "Included",
    value: "Theme ZIP, install guide, merchant documentation, licence and 12 months of updates.",
  },
  {
    label: "Evidence",
    value: "Theme Check 0 offences, zero shared files with Sikt, and a local journey suite. Native qualification is in progress.",
  },
] as const;

export const SERVICES: readonly ServiceRecord[] = [
  {
    id: "shopify-quick-fix",
    kicker: "01 / SHOPIFY",
    title: "Shopify quick fix",
    summary:
      "One live defect: a section that breaks, a drawer that traps the page, a theme-editor error, or a layout regression after an app install.",
    deliverables: [
      "Reproduction with viewport, browser and theme notes",
      "Patch on a branch or unpublished theme — never the live theme",
      "Before/after screenshots and a short regression note",
      "Handoff: what changed, why, and how to roll back",
    ],
    boundary: "Fixed-price quotation per defect. Deployment stays with you unless separately agreed.",
  },
  {
    id: "custom-liquid-section",
    kicker: "02 / SHOPIFY",
    title: "Custom Liquid section",
    summary:
      "A real section your merchant team can edit: JSON schema settings and blocks, responsive CSS, progressive JavaScript and a working no-JavaScript path.",
    deliverables: [
      "Section source with merchant settings and blocks",
      "Responsive layout at 320, 390, 768 and 1440",
      "Theme Check and theme-editor reload pass",
      "Install note and merchant editing guide",
    ],
    boundary: "One section per quoted scope. Theme Check and editor reload are part of acceptance.",
  },
  {
    id: "existing-design-implementation",
    kicker: "03 / FRONTEND",
    title: "Existing-design implementation",
    summary:
      "An approved design becomes production frontend — Liquid for Shopify, React or Next.js for apps — without redesigning it in the dark.",
    deliverables: [
      "Components and layout implemented against the approved design",
      "Accessibility pass: keyboard, focus, contrast and reduced motion",
      "Responsive verification at four widths",
      "A short drift report for anything the design could not specify",
    ],
    boundary: "You own the design decision. We own fidelity, accessibility and responsive behaviour.",
  },
  {
    id: "bounded-application-repair",
    kicker: "04 / REPAIR",
    title: "Bounded application repair",
    summary:
      "A React, Next.js or Node codebase that used to work — or an AI-assisted one that never quite did. We reproduce the defect, isolate the cause and return the smallest fix that holds.",
    deliverables: [
      "A reproduction before any code changes",
      "The smallest fix on a branch, not a rewrite by default",
      "A blocking regression test where the codebase supports one",
      "A cause note your team can learn from",
    ],
    boundary: "No open-ended rescue. If a rewrite is genuinely cheaper, we say so before quoting one.",
  },
];

export const AGENCY = {
  title: "Agency subcontracting",
  text:
    "White-label implementation capacity for studios: bounded tickets, your client relationship and your brand in front of the client. Every delivery ships with the same evidence as direct work.",
} as const;

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: "sikt",
    kicker: "CASE 01 / SHOPIFY THEME",
    status: "Submitted for review · not published",
    tone: "frozen",
    title: "Sikt",
    titleAccent: "two presets, one system",
    summary:
      "An original editorial Shopify theme with two structurally different presets: Sikt, a warm daylight study, and Djup, a low-light aperture-to-film home. Liquid, JSON sections and blocks, scoped CSS and progressive vanilla JavaScript, with a server-rendered content path that does not depend on JavaScript.",
    evidence: [
      {
        label: "Build",
        value: "Sikt 1.0.0 · commit 69ddefcc · 124 files · 0 media binaries · byte-identical rebuild",
      },
      {
        label: "Quality gates",
        value: "Theme Check 0/0/0 · 857/857 source and 900/900 archive checks · 15/15 targeted regressions",
      },
      {
        label: "Hosted QA",
        value: "118/118 served-source readback on two demo themes; test checkout on the live Director's Edition 01 demo stores",
      },
      {
        label: "Submission",
        value: "Shopify theme record 7739 · Submitted 2026-11-30 · not approved · 0 purchases, 0 installs",
      },
    ],
    limits:
      "Submitted and awaiting review — not approved, not published and with no sales. Status is recorded as of 2026-11-30; no later store readback was performed. The live demo storefronts still run the accepted predecessor, and demo photography and film are not cleared for public use, so they are excluded from this page.",
    figure: {
      asset: "siktPanel",
      width: 438,
      height: 740,
      portrait: true,
      alt: "Opening panel on the accepted Director's Edition 01 demo storefront, the predecessor of Sikt 1.0.0: a serif headline reading Carried by hand. on a warm paper panel, with a collection link and a small series caption.",
      caption:
        "Design language on the live demo storefront (accepted Director's Edition 01, predecessor to Sikt 1.0.0). Panel crop; demo photography excluded by its demo-display-only grant.",
    },
  },
  {
    id: "nullworx",
    kicker: "CASE 02 / FRONTEND",
    status: "Live product",
    tone: "live",
    title: "Nullworx",
    titleAccent: "UI Forge on the public edge",
    summary:
      "A live React effects product: nine gallery effects, two owner-approved WebGL studies, real component routes and copyable source. Next.js 16 App Router, React 19, TypeScript and CSS Modules, with an explicit full-render opt-in instead of autoplay.",
    evidence: [
      {
        label: "Released",
        value: "nullworx.space at commit f753eba; released 2026-11-14 and re-checked at the live edge 2026-12-04",
      },
      {
        label: "Release gates",
        value: "198 unit tests (1 optional-media skip) and 85 Playwright tests (3 skips) locally; 32/32 production HTTP and 32/32 production browser checks after release",
      },
      {
        label: "Visual Frontier",
        value: "Two public WebGL2 effect routes (four variants) with a 19-file consumer source closure; 16/16 fresh Next.js + Vite consumer cases",
      },
      {
        label: "Accessibility",
        value: "12 axe states with 0 violations; reduced-motion static modes; one shared GPU context",
      },
    ],
    limits:
      "Evidence is local Chromium and Linux WebKit plus release-edge checks — not field performance, search indexing, Safari or physical-device proof. This is our own product, not client work.",
    figure: {
      asset: "nullworxEffects",
      width: 1440,
      height: 1000,
      alt: "The UI Forge effect gallery at nullworx.space: large display type reading Find your signature detail above live Magnetic Focus, Glyph Morph and Prism Text preview cards.",
      caption: "nullworx.space/effects — live gallery, captured 2026-12-04.",
    },
    link: { href: "https://nullworx.space/effects", label: "Open the live gallery" },
  },
  {
    id: "frame",
    kicker: "CASE 03 / REPAIR",
    status: "Internal build · not deployed",
    tone: "frozen",
    title: "FRAME",
    titleAccent: "a defect, a fix, an independent check",
    summary:
      "A Shopify app and theme-app extension for campaign art direction. Sprint 07 repaired a persistent mobile product-label defect and closed an independent hostile review with no Critical/High finding — without inventing a merchant pilot that never ran.",
    evidence: [
      {
        label: "Repair",
        value: "Product label truncated mid-word at 320–390 px; reproduced, fixed and re-verified at 320/390, 200% text, 200% zoom and no-JS",
      },
      {
        label: "Verification",
        value: "55/55 local label checks · 40/40 in-silico security fixtures · 168/168 live dev-storefront runtime checks",
      },
      {
        label: "Review",
        value: "0 Critical / 0 High in the independent hostile review; the single Medium was fixed and diff-verified",
      },
      {
        label: "Snapshot",
        value: "Build 56d9299 · Shopify dev store",
      },
    ],
    limits:
      "Internal build, not deployed. No merchant has used it and no billing exists; the planned merchant pilot and price point are unvalidated hypotheses, not evidence. Verification is lab and dev-store only, on Chromium and desktop WebKit; the desktop WebKit fixture run predates the final build, and 200% text can clip the hero heading inside the fixed-aspect frame.",
    figure: {
      asset: "frameFixture",
      width: 390,
      height: 754,
      portrait: true,
      alt: "A 390-pixel test fixture with a dark hero frame: the product label chip contains a truncated long title with an ellipsis above the headline The Winter Knit and a Shop the merino button.",
      caption:
        "Local fixture rendered with the shipped frame.css and frame.js: a 116-character title is contained with a real ellipsis at 390 px, and the full title stays the accessible name.",
    },
  },
];

export const TRIAL = {
  kicker: "START SMALL",
  title: "Paid trial assignment",
  text:
    "Pricing is by written quotation for a bounded scope. If you want to test the working relationship first, a paid trial is one deliverable at one fixed price — the same process with a smaller boundary.",
  cta: "Ask for a trial quote",
} as const;

export const METHOD: readonly { step: string; title: string; text: string }[] = [
  {
    step: "01",
    title: "Brief",
    text: "You send the URL, platform, problem and deadline. We reply with a written scope: included, excluded, fixed quotation and definition of done.",
  },
  {
    step: "02",
    title: "Reproduce",
    text: "Before changing code we reproduce the defect or design gap in a browser and capture it at the sizes that matter.",
  },
  {
    step: "03",
    title: "Build",
    text: "The change lands on a branch or an unpublished theme. No silent rewrites, no dependency churn, no drive-by redesign.",
  },
  {
    step: "04",
    title: "Verify",
    text: "Tests, build, accessibility checks and screenshots. The receipt ships with the change, including what we could not verify.",
  },
];

export const CONTACT = {
  kicker: "05 / CONTACT",
  title: "Have a bounded problem?",
  titleAccent: "Send the boundary.",
  lede:
    "Send the URL, the platform, what is broken or needed, and the date it matters by. A short paragraph is enough. You will get a written reply: a scope, a price, or a plain no.",
  cta: "Email the studio",
  steps: [
    "We confirm the boundary in writing.",
    "You get a fixed quotation and a delivery date.",
    "Nothing starts until you accept the quote.",
  ],
  note:
    "The address above is the studio's published support mailbox. There is no newsletter, CRM or tracking on this page.",
} as const;
