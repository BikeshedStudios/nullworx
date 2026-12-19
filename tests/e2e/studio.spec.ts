import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("studio portfolio candidate", () => {
  test("renders the full commercial argument at desktop and mobile", async ({ page }) => {
    await page.goto("/studio", { waitUntil: "networkidle" });

    await expect(page.locator("h1")).toContainText("Three storefronts.");
    await expect(page.locator("h1")).toContainText("Built to ship.");

    for (const service of [
      "Shopify quick fix",
      "Custom Liquid section",
      "Existing-design implementation",
      "Bounded application repair",
    ]) {
      await expect(page.getByRole("heading", { name: service, exact: true })).toBeVisible();
    }

    for (const study of ["Sikt", "FRAME"]) {
      await expect(page.getByRole("heading", { name: new RegExp(`^${study}`) })).toBeVisible();
    }

    await expect(page.locator('a[href^="mailto:support@nullworx.space"]').first()).toBeVisible();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(desktopOverflow).toBeLessThanOrEqual(1);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("h1")).toBeVisible();
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(mobileOverflow).toBeLessThanOrEqual(1);
  });

  test("is indexable as the commercial studio route", async ({ page, request }) => {
    const response = await page.goto("/studio");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["x-robots-tag"] ?? "").not.toContain("noindex");

    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robots).toContain("index");
    expect(robots).not.toContain("noindex");

    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.status()).toBe(200);
    expect(await sitemapResponse.text()).toContain("/studio");
  });

  test("loads every figure with meaningful alternative text", async ({ page }) => {
    await page.goto("/studio", { waitUntil: "networkidle" });
    // The gallery lives in closed details elements: open them before measuring figures.
    await page.locator("details").evaluateAll((nodes) => nodes.forEach((node) => { (node as HTMLDetailsElement).open = true; }));
    // next/image is lazy by default: bring every figure into view so it is requested.
    const figures = page.locator("main img");
    for (let index = 0; index < (await figures.count()); index += 1) {
      await figures.nth(index).scrollIntoViewIfNeeded();
    }
    await page.waitForFunction(
      () => Array.from(document.images)
        .filter((image) => image.getClientRects().length > 0)
        .every((image) => image.complete && image.naturalWidth > 0),
      null,
      { timeout: 15_000 },
    );

    const images = await page.locator("img").evaluateAll((nodes) =>
      nodes
        .filter((node) => node.getClientRects().length > 0)
        .map((node) => {
          const image = node as HTMLImageElement;
          return {
            alt: image.getAttribute("alt") ?? "",
            naturalWidth: image.naturalWidth,
            currentSrc: image.currentSrc,
          };
        }),
    );

    expect(images.length).toBeGreaterThanOrEqual(3);
    for (const image of images) {
      expect(image.alt.length).toBeGreaterThan(10);
      expect(image.naturalWidth).toBeGreaterThan(0);
      expect(image.currentSrc).toMatch(/_next\/image|_next\/static\/media/);
    }
  });

  test("shows the accepted polish.1 features and install package for each theme", async ({ page }) => {
    await page.goto("/studio");
    for (const [theme, feature] of [
      ["SIGNAL", "Selectable instrument photographs with zoom, detail inspection and reset"],
      ["PRESS", "Campaign-to-flat-lay reveal with a divider and two endpoint buttons"],
      ["STAPLE", "Swipeable product counter with named shortcuts and pack-aware quick adds"],
    ]) {
      const card = page.getByRole("article").filter({
        has: page.getByRole("heading", { name: theme, exact: true }),
      });
      await expect(card.getByText(feature, { exact: true })).toBeVisible();
      await card.getByText("Installation requirements", { exact: true }).click();
      await expect(card.getByText(`Package: ${theme}-1.0.0-polish.1.zip`, { exact: true })).toBeVisible();
    }
  });

  test("passes an accessibility scan with keyboard focus on the contact action", async ({ page }) => {
    // Build-time rehearsal can scan the actual patched Liquid renderer on loopback.
    // Guarded staging independently requires the public storefront and the same full scan.
    const previewOrigin = process.env.COMMERCE_LOCAL_SIGNAL_ORIGIN;
    if (previewOrigin) {
      const target = new URL(previewOrigin);
      if (target.origin !== previewOrigin || target.protocol !== "http:" || target.hostname !== "127.0.0.1" || !target.port) {
        throw new Error("COMMERCE_LOCAL_SIGNAL_ORIGIN must be an HTTP loopback origin with a port.");
      }
      await page.route("https://signal.nullworx.space/**", async route => {
        const upstream = new URL(route.request().url());
        target.pathname = upstream.pathname;
        target.search = upstream.search;
        await route.fulfill({ response: await route.fetch({ url: target.href, maxRedirects: 0 }) });
      });
    }
    await page.goto("/studio", { waitUntil: "networkidle" });

    const preview = page.frameLocator("iframe");
    await expect(preview.getByRole("complementary", { name: "Storefront demonstration" })).toBeVisible();
    await expect(preview.locator("[data-carousel-title]")).toHaveText(/\S/);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);

    const email = page.locator('a[href^="mailto:"]').first();
    await email.focus();
    await expect(email).toBeFocused();

    const outline = await email.evaluate((node) => {
      const styles = getComputedStyle(node);
      return `${styles.outlineStyle} ${styles.outlineWidth}`;
    });
    expect(outline).not.toBe("none 0px");
  });
});
