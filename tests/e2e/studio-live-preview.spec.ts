import { test, expect } from "@playwright/test";

// Run against the complete Studio application. Intercepted fixtures test viewer
// lifecycle only; they do not attest the live storefronts or network performance.
const names = ["SIGNAL", "PRESS", "STAPLE"] as const;
const origin = (name: string) => `https://${name.toLowerCase()}.nullworx.space/`;
const fixture = `<!doctype html><meta name="viewport" content="width=device-width"><button onclick="this.textContent='Cart 1'">Add to cart</button><div style="height:1800px">Scrollable fixture</div>`;

test("Studio viewer starts with one lazy frame, preserves state on resize, and disposes frames", async ({ page }) => {
  test.setTimeout(120000);
  const requests: string[] = [];
  await page.route(/^https:\/\/(signal|press|staple)\.nullworx\.space\//, async (route) => {
    requests.push(route.request().url());
    await route.fulfill({ contentType: "text/html", body: fixture });
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/studio");
  const viewer = page.getByRole("region", { name: "Explore the storefronts." });
  const frame = viewer.locator("iframe");
  const launch = viewer.getByRole("button", { name: "Launch live preview" });
  await expect(frame).toHaveCount(1);
  await expect(frame).toHaveAttribute("loading", "lazy");
  await frame.scrollIntoViewIfNeeded();
  expect(requests.every((url) => url.startsWith(origin("SIGNAL")))).toBe(true);
  const content = viewer.frameLocator("iframe");
  await content.getByRole("button", { name: "Add to cart" }).click();
  await expect(content.getByRole("button", { name: "Cart 1" })).toBeVisible();
  await viewer.getByRole("button", { name: "Mobile", exact: true }).click();
  expect((await frame.boundingBox())!.width).toBeCloseTo(390, 0);
  await expect(content.getByRole("button", { name: "Cart 1" })).toBeVisible();
  await viewer.getByRole("button", { name: "Desktop", exact: true }).click();
  await expect(content.getByRole("button", { name: "Cart 1" })).toBeVisible();
  for (let i = 0; i < 7; i++) {
    for (const name of ["PRESS", "STAPLE", "SIGNAL"]) {
      await viewer.getByRole("button", { name, exact: true }).click();
      await expect(frame).toHaveCount(1);
      await expect(frame).toHaveAttribute("src", origin(name));
      await expect(viewer.getByRole("link", { name: "Open full storefront" })).toHaveAttribute("href", origin(name));
      await expect(content.getByRole("button", { name: "Add to cart" })).toBeVisible();
    }
  }
  await content.getByRole("button", { name: "Add to cart" }).click();
  await viewer.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(content.getByRole("button", { name: "Add to cart" })).toBeVisible();
  await viewer.getByRole("button", { name: "Close preview" }).click();
  await expect(frame).toHaveCount(0);
  await expect(launch).toBeFocused();
  for (const width of [375, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await launch.click();
    await expect(content.getByRole("button", { name: "Add to cart" })).toBeVisible();
    for (const mode of ["Mobile", "Desktop"]) {
      await viewer.getByRole("button", { name: mode, exact: true }).click();
      expect((await frame.boundingBox())!.width).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await viewer.getByRole("button", { name: "Close preview" }).click();
    await expect(frame).toHaveCount(0);
  }
  await expect(page.getByText("Sales open after qualification.", { exact: true })).toBeVisible();
});

test("unmocked storefronts render within Studio", async ({ page }) => {
  test.setTimeout(120000);
  test.skip(process.env.STUDIO_LIVE_PREVIEW_REAL !== "1", "Enable explicitly for network-dependent integration.");
  await page.goto("/studio");
  const viewer = page.getByRole("region", { name: "Explore the storefronts." });
  for (const name of names) {
    await viewer.getByRole("button", { name, exact: true }).click();
    const locator = viewer.locator("iframe");
    await expect(locator).toHaveCount(1);
    await expect(locator).toHaveAttribute("src", origin(name));
    const body = viewer.frameLocator("iframe").locator("body");
    // A load event by itself is insufficient (framing errors also load).
    await expect(body).toBeVisible({ timeout: 30000 });
    await expect.poll(async () => {
      const handle = await locator.elementHandle();
      const frame = await handle?.contentFrame();
      return frame?.url() ?? "";
    }, { timeout: 30000 }).toContain(origin(name));
    await expect.poll(async () => (await body.innerText()).trim().length, { timeout: 30000 }).toBeGreaterThan(30);
  }
  await viewer.getByRole("button", { name: "Close preview" }).click();
  await expect(viewer.locator("iframe")).toHaveCount(0);
});


test("commerce homepage showcases the themes and scoped services", async ({ page }) => {
  await page.route(/^https:\/\/(signal|press|staple)\.nullworx\.space\//, async (route) => {
    await route.fulfill({ contentType: "text/html", body: fixture });
  });
  await page.goto("/");
  if (process.env.NULLWORX_SITE === "operations") {
    await expect(page.locator("main iframe")).toHaveCount(0);
    await page.getByRole("link", { name: "Shopify studio", exact: true }).click();
    await expect(page).toHaveURL(/\/studio$/);
  }
  if (process.env.NULLWORX_SITE === "operations") {
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Three storefronts");
    await expect(page.getByRole("region", { name: "Explore the storefronts." }).locator("iframe")).toHaveCount(1);
    await expect(page.locator("#services-title")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://nullworx.space/studio");
    return;
  }
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Shopify themes");
  await expect(page.getByRole("region", { name: "Explore the storefronts." }).locator("iframe")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Need a Shopify developer?" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("heading", { name: "Refractive Type", exact: true })).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("heading", { name: "Impossible Material", exact: true })).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /https:\/\/nullworx\.space\/?$/);
});
