export const SITE_NAME = "nullworx.space";
export const SITE_COLLECTION_NAME = "UI Forge";
export const SITE_PUBLISHER = "Bikeshed Studios";
export const SITE_TAGLINE = "Shopify themes and Liquid development";
export const SITE_DESCRIPTION =
  "Independent Shopify theme and development studio in Sweden. Explore live SIGNAL, PRESS and STAPLE demos, custom Liquid sections and storefront troubleshooting.";
export const SITE_LANGUAGE = "en";
export const SOURCE_REPOSITORY = "https://github.com/BikeshedStudios/nullworx";
export const OWNER_PROFILE = "https://github.com/CipherCuttle";
export const DEFAULT_SITE_ORIGIN = "https://nullworx.space";
export const CANONICAL_HOST = "nullworx.space";

export function normaliseSiteOrigin(input: string | undefined): string {
  const raw = input?.trim() || DEFAULT_SITE_ORIGIN;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be an absolute URL.");
  }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS (local HTTP is allowed for development).");
  }
  if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a bare origin without a path, query or fragment.");
  }
  return url.origin;
}

export const siteOrigin = normaliseSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);

/** Canonical URLs use the verified deployment origin, never a request host. */
export function absoluteUrl(path = "/"): string {
  if (!path.startsWith("/")) throw new Error(`Canonical path must start with "/": ${path}`);
  // Match Next.js metadata output: the root canonical is the bare origin.
  if (path === "/") return siteOrigin;
  return new URL(path, `${siteOrigin}/`).toString();
}

export function canonicalUrl(path = "/"): string {
  return absoluteUrl(path);
}

export function isBuyMeACoffeeUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "buymeacoffee.com" || url.hostname === "www.buymeacoffee.com") &&
      url.pathname.length > 1
    );
  } catch {
    return false;
  }
}

export const DEFAULT_SUPPORT_URL = "https://buymeacoffee.com/bikeshedstudios";
export const supportUrl = isBuyMeACoffeeUrl(process.env.NEXT_PUBLIC_SUPPORT_URL)
  ? process.env.NEXT_PUBLIC_SUPPORT_URL
  : DEFAULT_SUPPORT_URL;

// A pack CTA is off by default until its Gumroad URL is verified and published.
export function isGumroadProductUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "bikeshedstudios.gumroad.com" &&
      /^\/l\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname) &&
      !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}
export function publishedGumroadProductUrl(url: string | undefined, published: string | undefined): string | null {
  return published === "1" && isGumroadProductUrl(url) ? url : null;
}
export const gumroadProductUrl = publishedGumroadProductUrl(
  process.env.NEXT_PUBLIC_GUMROAD_PRODUCT_URL,
  process.env.NEXT_PUBLIC_GUMROAD_PRODUCT_PUBLISHED
);

export const primaryNav = [
  { href: "/studio/services", label: "Shopify services" },
  { href: "/about", label: "About" },
] as const;

export const footerNav = [
  { href: "/studio/services", label: "Shopify services" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/licenses", label: "Licenses" },
] as const;

export const legalUpdated = "2026-10-28";
