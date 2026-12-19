import { expect, test } from "@playwright/test";
const routes = ["/", "/studio", "/studio/services", "/studio/themes/signal", "/studio/themes/press", "/studio/themes/staple", "/studio/docs", "/studio/support", "/about"];
const retired = ["/effects/ascii-waves", "/effects/refractive-type", "/effects/impossible-material", "/api/effects/visual-frontier/source", "/media/ascii/loop30-v2-807bb27e.mp4"];
test("commerce discovery is crawlable, unique and legacy routes are retired", async ({ page, request }) => {
  test.setTimeout(120000);
  await page.route(/^https:\/\/(signal|press|staple)\.nullworx\.space\//, route => route.fulfill({ contentType: "text/html", body: "<h1>Storefront fixture</h1>" }));
  const titles = new Set<string>(); const descriptions = new Set<string>();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of routes) {
    const response = await page.goto(path, {waitUntil:"domcontentloaded"});
    expect(response?.status()).toBe(200);
    const canonical = path === "/" ? "https://nullworx.space" : `https://nullworx.space${path}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    const meta = page.locator('meta[name="robots"]'); await expect(meta).toHaveAttribute("content", /index/); await expect(meta).not.toHaveAttribute("content", /noindex/);
    await expect(page.locator('meta[name="googlebot"]')).not.toHaveAttribute("content", /noindex/);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator('header a[href^="/effects"], footer a[href^="/effects"]')).toHaveCount(0);
    titles.add(await page.title()); descriptions.add(await page.locator('meta[name="description"]').getAttribute("content") ?? "");
    expect(sitemap).toContain(canonical);
    await page.setViewportSize({width:390,height:844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  expect(titles.size).toBe(routes.length); expect(descriptions.size).toBe(routes.length);
  if (process.env.NULLWORX_SITE === "operations") {
    const fish = retired.find(path => path.startsWith("/media/"))!;
    expect((await request.head(fish)).status()).toBe(200);
  }
  for (const path of retired.filter(path => process.env.NULLWORX_SITE !== "operations" || !path.startsWith("/media/"))) { expect([404,410]).toContain((await request.get(path,{maxRedirects:0})).status()); expect(sitemap).not.toContain(path); }
});
