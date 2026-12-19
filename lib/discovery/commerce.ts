/** Owner-approved commerce-first public discovery scope, 2026-12-08. */
export const operationsHome = process.env.NULLWORX_SITE === "operations";
export const HOME_TITLE = operationsHome ? "Nullworx — Research tools for operations teams" : "Shopify themes & Liquid development | Nullworx Studio";
export const HOME_DESCRIPTION = operationsHome ? "Explore how Nullworx uses sensor records, small experiments and human review to help operations teams decide which changes are worth testing." : "Explore live Shopify theme demos by Nullworx Studio. Hire a Swedish developer for custom Liquid sections, theme customization, mobile fixes and storefront QA.";
export const RETIRED_EFFECTS = new Set(["ascii-waves", "refractive-type", "impossible-material"]);
export const COMMERCE_PATHS = ["/", "/studio", "/studio/services", "/studio/themes/signal", "/studio/themes/press", "/studio/themes/staple", "/studio/docs", "/studio/support", "/about"] as const;
export const INDEXABLE_PATHS = [...COMMERCE_PATHS, "/kits/bento-duo"] as const;
export const isCommercePath = (path: string) => COMMERCE_PATHS.some(entry => entry === path);
