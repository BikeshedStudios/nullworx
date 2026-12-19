import { test, expect } from "@playwright/test";

test("commercial support link remains accessible", async ({ page }) => {
  await page.goto("/");
  if (process.env.NULLWORX_SITE === "operations") {
    await expect(page.locator("main iframe")).toHaveCount(0);
    await page.getByRole("link", { name: "Shopify studio", exact: true }).click();
    await expect(page).toHaveURL(/\/studio$/);
  }
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Support", exact: true })).toHaveAttribute("href", "/studio/support");
});

test("Drops destination doesn't silently collect emails without explicit activation", async ({ page }) => {
  await page.goto("/drops");
  await expect(page.getByRole("heading", { name: "Get Nullworx Drops" })).toBeVisible();
  const input = page.getByRole("textbox", { name: "Email address" });
  await expect(input).toHaveCount(0);
  await expect(page.getByText("Signups are not active yet.", { exact: false })).toBeVisible();
});

test("published Bento Duo is discoverable but the premium files are not public", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.locator('main a[href="/kits/bento-duo"]')).toHaveCount(0);
  await page.goto("/kits/bento-duo");
  await expect(page.getByRole("heading", { name: /Two ways to/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Orbit Bento 02" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Foil Reactor" })).toBeVisible();
  const checkout = page.locator("[data-bento-checkout]").first();
  await expect(checkout).toHaveAttribute("href", "https://bikeshedstudios.gumroad.com/l/dordxw");
  await expect(checkout).toHaveAttribute("target", "_blank");
  await expect(checkout).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByText(/MIT-licensed/).first()).toBeVisible();
  await expect(page.locator("main img")).toHaveCount(0);
  await expect(page.locator("[data-live-kit]")).toHaveCount(2);
  const pathNames = await page.locator("main a[href]").evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).getAttribute("href")));
  expect(pathNames.some((value) => !!value && /\.(tgz|zip)(\?|$)/i.test(value))).toBe(false);
  if (isMobile) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test("Bento Duo keeps the separate unpublished Creator Pack invisible", async ({ page }) => {
  await page.goto("/kits/bento-duo");
  await expect(page.locator('[href="https://bikeshedstudios.gumroad.com/l/lkcagw"]')).toHaveCount(0);
  await expect(page.locator("[data-bento-checkout]")).toHaveCount(2);
});
