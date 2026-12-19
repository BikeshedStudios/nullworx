/**
 * Collection 01 — commercial theme surface.
 *
 * Product details reflect the accepted Collection 01 polish.1 candidate.
 * The public source export uses original placeholder captures; the private
 * demo captures are not redistribution-cleared and are not included.
 *
 * Demo URLs are added after the permanent public demos pass their edge checks.
 */

import type { StaticImageData } from "next/image";
import signalHome from "@/app/studio/assets/signal-home-public.webp";
import signalProduct from "@/app/studio/assets/signal-product-public.webp";
import signalCart from "@/app/studio/assets/signal-cart-public.webp";
import signalMobile from "@/app/studio/assets/signal-mobile-public.webp";
import pressHome from "@/app/studio/assets/press-home-public.webp";
import pressProduct from "@/app/studio/assets/press-product-public.webp";
import pressCart from "@/app/studio/assets/press-cart-public.webp";
import pressMobile from "@/app/studio/assets/press-mobile-public.webp";
import stapleHome from "@/app/studio/assets/staple-home-public.webp";
import stapleProduct from "@/app/studio/assets/staple-product-public.webp";
import stapleCart from "@/app/studio/assets/staple-cart-public.webp";
import stapleMobile from "@/app/studio/assets/staple-mobile-public.webp";

import { STOREFRONT_DEMOS } from "@/app/studio/storefront-demos";

export type ThemeId = "signal" | "press" | "staple";

export interface ThemeProduct {
  readonly id: ThemeId;
  readonly name: string;
  readonly kicker: string;
  readonly category: string;
  readonly summary: string;
  readonly features: readonly string[];
  readonly priceUsd: number;
  readonly packageName: string;
  readonly requirements: readonly string[];
  readonly demoUrl: string | null;
  readonly purchaseUrl: string;
  readonly screenshot: {
    readonly src: StaticImageData;
    readonly width: number;
    readonly height: number;
    readonly alt: string;
  };
  readonly productImage: StaticImageData;
  readonly cartImage: StaticImageData;
  readonly mobileImage: StaticImageData;
}

export const THEME_TERMS = {
  price: "$99 planned",
  updates: "12 months of included updates",
  licence: "One production Shopify store per licence",
  support: "Installation and reproducible-defect support included",
  custom: "Custom work, data entry and photography are quoted separately",
  media: "Demo photography and demo products are not included in the ZIP",
  tax: "Tax and VAT treatment is confirmed at checkout",
} as const;

export const THEMES: readonly ThemeProduct[] = [
  {
    id: "signal",
    name: "SIGNAL",
    kicker: "01 / SIGNAL",
    category: "Audio hardware retail",
    summary:
      "A Shopify storefront for recording and synthesis hardware. Shoppers can switch between instrument, field and detail photographs, then zoom in to inspect the controls before opening the product.",
    features: [
      "Selectable instrument photographs with zoom, detail inspection and reset",
      "Instrument rack carousel and animated bento index",
      "Native product forms, cart and no-JS purchase path",
      "Bundled IBM Plex Condensed and Mono under the SIL Open Font License",
    ],
    priceUsd: 99,
    packageName: "SIGNAL-1.0.0-polish.1.zip",
    requirements: [
      "Shopify Online Store 2.0 (JSON templates and sections)",
      "No app required; optional metafields for specifications",
      "English storefront locale; no translated locale files are bundled",
      "Merchant supplies product photography and copy",
    ],
    productImage: signalProduct,
    cartImage: signalCart,
    mobileImage: signalMobile,
    demoUrl: STOREFRONT_DEMOS.find(demo => demo.id === "signal")!.url,
    purchaseUrl:
      "mailto:support@nullworx.space?subject=Availability%20SIGNAL%20%E2%80%94%20planned%20%2499",
    screenshot: {
      src: signalHome,
      width: 1440,
      height: 900,
      alt: "Public placeholder for the SIGNAL storefront capture; private demo photography is not included.",
    },
  },
  {
    id: "press",
    name: "PRESS",
    kicker: "02 / PRESS",
    category: "Print-led apparel and editions",
    summary:
      "A newspaper-style storefront for apparel drops and print editions. A movable divider reveals the garment flat lay within the campaign photograph so shoppers can see the print and fit.",
    features: [
      "Campaign-to-flat-lay reveal with a divider and two endpoint buttons",
      "Magazine bento, lookbook and archive templates",
      "Edition and size data through native variants and metafields",
      "System type stacks; no bundled font binaries",
    ],
    priceUsd: 99,
    packageName: "PRESS-1.0.0-polish.1.zip",
    requirements: [
      "Shopify Online Store 2.0 (JSON templates and sections)",
      "No app required; optional metafields for edition notes",
      "English storefront locale; no translated locale files are bundled",
      "Merchant supplies garment photography, size data and copy",
    ],
    productImage: pressProduct,
    cartImage: pressCart,
    mobileImage: pressMobile,
    demoUrl: STOREFRONT_DEMOS.find(demo => demo.id === "press")!.url,
    purchaseUrl:
      "mailto:support@nullworx.space?subject=Availability%20PRESS%20%E2%80%94%20planned%20%2499",
    screenshot: {
      src: pressHome,
      width: 1440,
      height: 900,
      alt: "Public placeholder for the PRESS storefront capture; private demo photography is not included.",
    },
  },
  {
    id: "staple",
    name: "STAPLE",
    kicker: "03 / STAPLE",
    category: "Specialty pantry and shelf retail",
    summary:
      "A Shopify storefront for pantry, coffee and packaged goods. Shoppers can browse packaging on a swipeable counter, choose a pack and check the selection in the bag.",
    features: [
      "Swipeable product counter with named shortcuts and pack-aware quick adds",
      "Pairing row with add-both and a dedicated prep-guide template",
      "Native variants, selling-plan and cart paths",
      "System type stacks; no bundled font binaries",
    ],
    priceUsd: 99,
    packageName: "STAPLE-1.0.0-polish.1.zip",
    requirements: [
      "Shopify Online Store 2.0 (JSON templates and sections)",
      "No app required; optional metafields for pairings and brew notes",
      "English storefront locale; no translated locale files are bundled",
      "Merchant supplies product photography, weights and copy",
    ],
    productImage: stapleProduct,
    cartImage: stapleCart,
    mobileImage: stapleMobile,
    demoUrl: STOREFRONT_DEMOS.find(demo => demo.id === "staple")!.url,
    purchaseUrl:
      "mailto:support@nullworx.space?subject=Availability%20STAPLE%20%E2%80%94%20planned%20%2499",
    screenshot: {
      src: stapleHome,
      width: 1440,
      height: 900,
      alt: "Public placeholder for the STAPLE storefront capture; private demo photography is not included.",
    },
  },
];
