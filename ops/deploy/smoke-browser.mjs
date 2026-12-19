#!/usr/bin/env node
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { publicPaths, canonicalOrigin, legacyRelease, featuredMode, featuredMedia, preFrontierReleases, pathsForRelease, operationsMode, commerceMode, commercePages, retiredPaths } from "./smoke-http.mjs";

const { values } = parseArgs({ options: {
  "base-url": { type: "string" }, report: { type: "string" }, "live-demo-accessibility": { type: "boolean", default: false },
  commit: { type: "string", default: "" }, digest: { type: "string", default: "" }, media: { type: "string", default: "unavailable" },
} });
const base = new URL(values["base-url"]);
if (!["unavailable", featuredMode, commerceMode, operationsMode].includes(values.media)) throw new Error("Unsupported media mode");
const featured = values.media === featuredMode;
const operations = values.media === operationsMode;
const commerce = operations || values.media === commerceMode;
const liveDemoAccessibility = values["live-demo-accessibility"];
if (liveDemoAccessibility && !commerce) throw new Error("Live demo accessibility is a commerce release gate");
if (base.origin !== canonicalOrigin && !(base.protocol === "http:" && base.hostname === "127.0.0.1")) throw new Error("Use the canonical domain or an explicit loopback tunnel");
const checks = [];
const legacy = values.commit === legacyRelease;
const scopedPages = pathsForRelease(values.commit, publicPaths);
const pages = commerce ? commercePages : legacy ? scopedPages.filter(path => path === "/" || path === "/effects" || path.startsWith("/effects/")) : scopedPages;
// Only intercept public /media URLs and video files, never Next's /_next/static/media/*.woff2 fonts.
const isVideoResource = url => url.pathname.startsWith("/media/") || /\.(?:mp4|webm)$/i.test(url.pathname);
// GitHub-hosted runners cannot use the Chromium sandbox. These smoke checks run
// against a local/loopback review server. Set PLAYWRIGHT_CHROMIUM_SANDBOX=1 where
// a sandbox is available.
const browser = await chromium.launch({ channel:process.env.PLAYWRIGHT_CHANNEL || undefined, chromiumSandbox: process.env.PLAYWRIGHT_CHROMIUM_SANDBOX === "1", headless: true });
async function check(name, fn, options = {}) {
  const context = await browser.newContext({ baseURL: base.origin, viewport: { width: 390, height: 844 }, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await fn(page);
    expect(errors, "Uncaught browser errors").toEqual([]);
    checks.push({ name, passed: true });
  } catch (error) { checks.push({ name, passed: false, error: error.message.slice(0, 1800) }); }
  finally { await context.close(); }
}
try {
  for (const path of pages) await check(`mobile ${path}`, async page => {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    if (base.origin === canonicalOrigin && path === "/effects/digital-wake") {
      expect(response.status()).toBe(404);
      expect(response.headers()["x-robots-tag"]).toContain("noindex");
      return;
    }
    expect(response.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /width=device-width/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Mobile horizontal overflow").toBe(true);
  });
  if (operations) {
    for (const [label, width, reducedMotion] of [["desktop",1440,"no-preference"],["mobile",390,"no-preference"],["reduced motion",320,"reduce"]]) {
      await check("operational journey " + label, async page => {
        await page.goto("/");
        await expect(page.getByRole("heading",{level:1,name:"Nullworx"})).toHaveCount(1);
        await expect(page.locator("[data-phosphor-surface]")).toHaveAttribute("data-ready","true");
        await expect(page.locator("[data-aquatic-canvas]")).toHaveAttribute("data-aquatic-ready","true");
        const video = page.locator("[data-phosphor-surface] video");
        expect(await video.evaluate(v=>[new URL(v.currentSrc).pathname,v.loop,v.muted,v.playsInline,v.videoWidth,v.videoHeight])).toEqual([featuredMedia.src,true,true,true,1920,1080]);
        if (reducedMotion === "reduce") expect(await video.evaluate(v=>v.paused)).toBe(true);
        else {
          const time = await video.evaluate(v=>v.currentTime);
          await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(time+.08);
          await page.getByRole("button",{name:"Pause animation",exact:true}).click();
          await expect.poll(()=>video.evaluate(v=>v.paused)).toBe(true);
        }
        await page.locator('a[href="#systems"]').click();
        await expect(page.locator("#systems-title")).toBeInViewport();
        if (reducedMotion !== "reduce") await expect.poll(()=>page.locator("[data-aquarium-video]").evaluate(v=>v.currentTime)).toBeGreaterThan(.1);

        // The reference scenario: apparently healthy -> gaps -> prior outcome -> review.
        await page.locator('a[href="#evidence-qualify"]').first().click();
        await expect(page.locator('[data-scenario-panel="qualify"]')).toBeVisible();
        const slot = page.getByRole("checkbox",{name:"Reading 1",exact:true});
        await slot.uncheck();
        await expect(page.locator('[data-observation-demo="qualify"] [data-demo-readout]')).toContainText("9 of 12");
        await expect(page.locator('[data-observation-demo="qualify"] [data-demo-readout]')).toContainText("75%");
        await slot.check();
        await page.locator('[data-scenario-panel="qualify"] a[href="#evidence-test"]').click();
        await expect(page.locator('[data-scenario-panel="test"]')).toBeVisible();
        const sample = page.locator('[data-observation-demo="test"] input[type="range"]');
        await sample.fill("8");
        await expect(page.locator('[data-observation-demo="test"] [data-demo-readout]')).toContainText("1.55–2.13");
        await sample.fill("24");
        await expect(page.locator('[data-observation-demo="test"] [data-demo-readout]')).toContainText("1.67–2.01");
        await page.locator('[data-scenario-panel="test"] a[href="#evidence-review"]').click();
        await expect(page.locator('[data-scenario-panel="review"]')).toBeVisible();
        await page.getByRole("checkbox",{name:"Named reviewer"}).uncheck();
        await expect(page.locator('[data-observation-demo="review"] [data-demo-readout]')).toContainText("Missing");
        await page.getByRole("checkbox",{name:"Named reviewer"}).check();
        await expect(page.locator('[data-observation-demo="review"] [data-demo-readout]')).toContainText("Handoff complete");

        const contact = page.getByRole("link",{name:/discuss a pilot/i});
        await contact.scrollIntoViewIfNeeded();
        await expect(contact).toBeInViewport();
        await expect(contact).toHaveAttribute("href","mailto:support@nullworx.space?subject=Nullworx%20pilot%20enquiry");

        // The compact evidence ledger distinguishes software, findings and hypotheses.
        await page.evaluate(() => { window.location.hash = "#evidence"; });
        await expect(page.locator("#evidence-title")).toBeInViewport();
        await expect(page.locator("#evidence")).toContainText("No customer pilot has been completed");
        await expect(page.locator("#evidence")).toContainText("EVIDENCE-01");
        await expect(page.locator("#evidence")).toContainText("UNPROVEN HYPOTHESES");

        // Optional technical inspection reuses the accepted source-clock control.
        await page.evaluate(() => { window.location.hash = "#systems"; });
        await page.locator("#evidence-observe summary").click();
        await expect(page.locator('#evidence-observe [data-observation-demo="observe"]')).toBeVisible();
        await expect(page.locator('#evidence-observe [data-observation-demo="observe"] [data-demo-readout]')).toContainText("Receipt − observation = 2 s");

        const scan = await new AxeBuilder({page}).analyze();
        expect(scan.violations.map(v=>v.id)).toEqual([]);
        if (reducedMotion === "reduce") {
          await page.goto("/#pilot");
          await page.reload();
          await expect(page.getByRole("link",{name:/discuss a pilot/i})).toBeInViewport();
          await page.goto("/#evidence-review");
          await page.reload();
          await expect(page.locator('[data-scenario-panel="review"]')).toBeVisible();
          await expect(page.locator("#evidence-review-title")).toBeInViewport();
          await page.goto("/#resolution");
          await page.reload();
          const control = page.locator("[data-aquarium-control]");
          if (await control.isVisible()) {
            const box = await control.boundingBox();
            expect((await page.locator("#resolution-title").boundingBox()).y).toBeGreaterThan(box.y + box.height);
          }
          await page.goto("/#purpose-title");
          await page.reload();
          await expect(page.locator("#purpose-title")).toBeInViewport();
        }
      },{viewport:{width,height:width===1440?900:844},isMobile:width<500,hasTouch:width<500,reducedMotion});
    }

    await check("scenario keyboard and URL state", async page => {
      await page.goto("/#systems");
      const tabs = page.locator('[role="tab"]');
      await tabs.first().focus();
      await page.keyboard.press("ArrowRight");
      await expect(tabs.nth(1)).toHaveAttribute("aria-selected","true");
      await expect(tabs.nth(1)).toBeFocused();
      await expect(page.locator('[data-scenario-panel="qualify"]')).toBeVisible();
      await expect(page).toHaveURL(/#evidence-qualify$/);
      await page.keyboard.press("End");
      await expect(tabs.nth(3)).toHaveAttribute("aria-selected","true");
      await expect(page.locator('[data-scenario-panel="review"]')).toBeVisible();
      await expect(page).toHaveURL(/#evidence-review$/);
      await page.locator('[data-scenario-panel="review"]').getByRole("button",{name:/Previous/i}).click();
      await expect(page.locator('[data-scenario-panel="test"]')).toBeVisible();
      await expect(page.locator("#evidence-test-title")).toBeFocused();
    });

    await check("scenario history and Back state", async page => {
      await page.goto("/");
      await page.waitForTimeout(700);
      await page.evaluate(() => { window.location.hash = "#evidence"; });
      await page.waitForTimeout(300);
      await page.locator('[role="tab"]').nth(1).click();
      await expect(page.locator('[data-scenario-panel="qualify"]')).toBeVisible();
      await page.locator('[data-scenario-panel="qualify"] a[href="#evidence-test"]').click();
      await expect(page.locator('[data-scenario-panel="test"]')).toBeVisible();
      await page.goBack();
      await page.waitForTimeout(500);
      await expect(page.locator('[data-scenario-panel="healthy"]')).toBeVisible();
      await expect(page.locator('[data-scenario-panel="test"]')).toBeHidden();
      await expect(page).toHaveURL(/\/$/);
    });

    await check("pilot brief draft builder", async page => {
      await page.goto("/#pilot");
      await expect(page.getByRole("heading",{name:"Fund a bounded test, not a platform."})).toBeVisible();
      const submit = page.getByRole("button",{name:/Prepare email draft/i});
      await submit.click();
      await expect(page.locator("[data-pilot-draft]")).toHaveCount(0);
      // Native required/minLength accept whitespace; trimmed validation must not.
      await page.getByRole("textbox",{name:"Name",exact:true}).fill("   ");
      await page.getByRole("textbox",{name:"Organisation",exact:true}).fill("   ");
      await page.getByRole("textbox",{name:/One decision you want to test/}).fill("    ");
      await submit.click();
      await expect(page.locator("[data-pilot-draft]")).toHaveCount(0);
      await expect(page.locator("[data-pilot-status]")).toContainText("Please complete the required fields.");
      await expect(page.getByRole("textbox",{name:"Name",exact:true})).toBeFocused();
      await page.getByRole("textbox",{name:"Name",exact:true}).fill("Ada Lovelace");
      await page.getByRole("textbox",{name:"Organisation",exact:true}).fill("Example Ops");
      await page.getByRole("textbox",{name:/One decision you want to test/}).fill("Can a room check cut lost meeting time?");
      await submit.click();
      await expect(page.locator("[data-pilot-status]")).toContainText("Draft ready");
      const link = page.locator("[data-pilot-draft-link]");
      await expect(link).toBeVisible();
      await expect(link).toBeFocused();
      const href = (await link.getAttribute("href")) ?? "";
      expect(href.startsWith("mailto:support@nullworx.space?subject=")).toBe(true);
      expect(decodeURIComponent(href)).toContain("Ada Lovelace");
      expect(decodeURIComponent(href)).toContain("Can a room check cut lost meeting time?");
      await page.getByRole("button",{name:"Copy brief"}).click();
      await expect(page.locator("[data-pilot-status]")).toContainText(/copied|copied to clipboard/i);
      await expect(page).toHaveURL(/#pilot$/);
    },{permissions:["clipboard-read","clipboard-write"]});

    await check("media failure fallback",async page=>{
      await page.route(isVideoResource, route=>route.abort());
      await page.goto("/");
      await expect(page.locator("[data-aquatic-canvas]")).toHaveAttribute("data-aquatic-ready","true");
      await page.locator('a[href="#pilot"]').click();
      await expect(page.getByRole("link",{name:/discuss a pilot/i})).toBeInViewport();
      await expect(page.locator("main")).not.toContainText(/owner.review|unavailable|no substitute/i);
    });
  }
  if (commerce) {
    await check("commerce navigation", async page => {
      await page.goto("/");
      if (operations) {
        await page.getByRole("link",{name:"Shopify studio",exact:true}).click();
        await expect(page).toHaveURL(base.origin + "/studio");
      } else await expect(page.getByRole("heading", {level: 1})).toContainText("Shopify themes");
      await expect(page.locator("main canvas, main video")).toHaveCount(0);
      await expect(page.locator('header a[href^="/effects"], footer a[href^="/effects"]')).toHaveCount(0);
      await page.getByText("Menu", { exact: true, selector: "summary" }).click();
      await page.getByRole("navigation", { name: "Mobile navigation", exact: true }).getByRole("link", {name: "Shopify services", exact: true}).click();
      await expect(page).toHaveURL(`${base.origin}/studio/services`);
      await expect(page.getByRole("heading", {level:1})).toContainText("Shopify Liquid development");
      await expect(page.locator('main a[href^="mailto:support@nullworx.space"]').first()).toBeVisible();
    });
    for (const path of retiredPaths.filter(path=>!operations || path !== featuredMedia.src)) await check(`retired ${path}`, async page => {
      expect([404,410]).toContain((await page.request.get(path, {maxRedirects:0})).status());
    });
    for (const path of operations ? ["/studio"] : ["/", "/studio"]) await check(`${liveDemoAccessibility ? "live demo accessibility" : "real storefronts"} ${path}`, async page => {
      await page.goto(path, {waitUntil:"domcontentloaded"});
      const viewer = page.getByRole("region", {name:"Explore the storefronts."});
      for (const name of ["SIGNAL", "PRESS", "STAPLE"]) {
        await viewer.getByRole("button", {name, exact:true}).click();
        const frame = viewer.locator("iframe");
        await expect(frame).toHaveCount(1);
        await frame.scrollIntoViewIfNeeded();
        const target = `https://${name.toLowerCase()}.nullworx.space/`;
        await expect(frame).toHaveAttribute("src", target);
        await expect.poll(async () => { const handle = await frame.elementHandle(); const inner = await handle?.contentFrame(); return inner?.url() ?? ""; }, {timeout:30000}).toContain(target);
        const storefront = viewer.frameLocator("iframe");
        const body = storefront.locator("body");
        await expect(body).toBeVisible({timeout:30000});
        await expect.poll(async () => (await body.innerText()).trim().length, {timeout:30000}).toBeGreaterThan(30);
        if (liveDemoAccessibility) {
          await expect(storefront.getByRole("complementary", { name: "Storefront demonstration" })).toHaveText("Demonstration — simulated checkout. Not a live Shopify store.");
          if (name === "SIGNAL") await expect(storefront.locator("[data-carousel-title]")).toHaveText(/\S/);
          const results = await new AxeBuilder({ page }).analyze();
          expect(results.incomplete.some(rule => rule.id === "frame-tested"), `${name} frame must be scanned`).toBe(false);
          expect(results.violations.map(rule => ({ id: rule.id, nodes: rule.nodes.map(node => node.target) })), `${name} full-page accessibility`).toEqual([]);
        }
        await viewer.getByRole("button", {name:"Mobile", exact:true}).click();
        expect((await frame.boundingBox()).width).toBeLessThanOrEqual(390);
        await viewer.getByRole("button", {name:"Desktop", exact:true}).click();
      }
      await viewer.getByRole("button", {name:"Close preview"}).click();
      await expect(viewer.locator("iframe")).toHaveCount(0);
    }, {viewport:{width:1440,height:1000}});
  } else {
  if (!preFrontierReleases.has(values.commit)) {
    for (const [slug, label, controls] of [["refractive-type", "A", ["Dispersion", "Deformation"]], ["impossible-material", "C", ["Tension", "Iridescence"]]]) {
      for (const variant of [0, 1]) await check(`visual frontier ${label}${variant + 1}`, async page => {
        await page.goto(`/effects/${slug}`);
        if (variant) await page.getByRole("button", { name: new RegExp(`^${label}2 /`) }).click();
        await page.getByRole("button", { name: "Activate full WebGL effect", exact: true }).click();
        const surface = page.locator(`[data-frontier="${slug}"]`);
        await surface.scrollIntoViewIfNeeded();
        await expect(surface).toHaveAttribute("data-status", "ready");
        await expect(surface).toHaveAttribute("data-mode", "full");
        await expect(surface).toHaveAttribute("data-variant", String(variant));
        await expect(surface.locator("canvas")).toHaveCount(1);
        const host = surface.locator('[role="img"]');
        await expect(host).toHaveAttribute("data-running", "false");
        const picture = () => surface.locator("canvas").evaluate(canvas => canvas.toDataURL());
        for (const control of controls) {
          const before = await picture();
          const input = page.getByRole("slider", { name: control, exact: true });
          await input.focus(); await input.press("Home");
          await surface.scrollIntoViewIfNeeded();
          await expect.poll(picture).not.toBe(before);
        }
        const before = await picture();
        await host.focus(); await host.press("ArrowRight");
        await expect.poll(picture).not.toBe(before);
        await page.getByRole("button", { name: "Reset", exact: true }).click();
        for (const [i, control] of controls.entries()) await expect(page.getByRole("slider", { name: control, exact: true })).toHaveValue(slug === "refractive-type" && i === 1 ? "0.45" : slug === "impossible-material" && i === 1 ? "0.55" : "0.5");
      });
    }
    await check("visual frontier complete source", async page => {
      const response = await page.request.get("/api/effects/visual-frontier/source");
      expect(response.ok()).toBe(true);
      const { sources } = await response.json();
      for (const file of ["frontier.tsx", "frontier.module.css", "runtime.ts", "gpu-session.ts", "renderers/refractive.ts", "renderers/quicksilver.compiled.json", "renderers/mineral.ts", "renderers/font-data.ts", "renderers/harfbuzz-data.ts", "THIRD_PARTY_NOTICES.md"]) expect(sources[file]?.length).toBeGreaterThan(100);
      expect(Object.keys(sources).join(" ")).not.toMatch(/pigment|brush|pixi/i);
    });
  }
  await check("navigation home to gallery to effect", async page => {
    await page.goto("/");
    await page.getByLabel("Open navigation", { exact: true }).click();
    await page.getByRole("navigation", { name: "Mobile navigation", exact: true }).getByRole("link", { name: "Effects", exact: true }).click();
    await expect(page).toHaveURL(`${base.origin}/effects`);
    // The URL can change before the outgoing homepage DOM is removed.
    await expect(page.getByRole('heading', { level: 1, name: /Find your/ })).toBeVisible();
    const magneticCard = page.locator('main h3 a[href="/effects/magnetic-focus"]');
    await expect(magneticCard).toHaveCount(1);
    await magneticCard.click();
    await expect(page.locator("h1")).toContainText("Magnetic Focus");
    await page.getByRole("button", { name: /^Copy example/ }).focus();
    await expect(page.getByRole("button", { name: /^Copy example/ })).toBeFocused();
  });
  for (const path of ["/", "/effects/ascii-waves"]) await check(`${featured ? "featured media failure fallback" : "procedural ASCII fallback"} ${path}`, async page => {
    // Unprovisioned media must not be fetched: the default is the original procedural renderer.
    let mediaRequests = 0;
    await page.route(isVideoResource, route => {
      mediaRequests++;
      return route.fulfill({ status: 404, body: "Smoke: unavailable media" });
    });
    await page.goto(path);
    const field = page.locator("[data-procedural-ascii]").first();
    await expect(field).toBeVisible();
    await expect(field).toHaveAttribute("data-reduced", "true");
    await expect(field).toHaveAttribute("data-playing", "false");
    await expect(field).toHaveAttribute("data-frame", /^\d+$/);
    await expect(field.locator("canvas")).toBeVisible();
    await expect(page.getByLabel("ASCII local video")).toBeVisible();
    await expect(page.locator("[data-ascii-field]")).toHaveCount(0);
    if (featured && path === "/") expect(mediaRequests).toBeGreaterThan(0);
    else expect(mediaRequests).toBe(0);
  });
  if (featured) for (const [label, width, reducedMotion] of [["mobile", 390, "no-preference"], ["desktop", 1440, "no-preference"], ["reduced motion", 390, "reduce"]]) {
    await check(`featured fish ${label}`, async page => {
      await page.goto("/");
      const field = page.locator("[data-ascii-field]").first();
      await expect(field).toBeVisible({ timeout: 30000 });
      await field.scrollIntoViewIfNeeded();
      await expect(field).toHaveAttribute("data-detail", "dense");
      await expect(page.getByLabel("local video character detail")).toHaveValue("8");
      const attribution = page.locator("[data-ascii-attribution]").first();
      await expect(attribution).toContainText(featuredMedia.credit);
      await expect(attribution).toContainText(/permission/i);
      await expect(attribution.locator('a[href*="creativecommons.org"]')).toHaveCount(0);
      await expect.poll(async () => Number(await field.getAttribute("data-output-energy")), { timeout: 30000 }).toBeGreaterThan(0.3);
      const video = field.locator("video");
      const metadata = await video.evaluate(media => ({ src: new URL(media.currentSrc).pathname, muted: media.muted, inline: media.playsInline, width: media.videoWidth, height: media.videoHeight, duration: media.duration }));
      expect(metadata).toMatchObject({ src: featuredMedia.src, muted: true, inline: true, width: 1920, height: 1080 });
      expect(metadata.duration).toBeGreaterThanOrEqual(29.9);
      expect(metadata.duration).toBeLessThanOrEqual(30.1);
      if (reducedMotion === "reduce") {
        await expect(field).toHaveAttribute("data-phase", "reduced");
        expect(await video.evaluate(media => media.paused)).toBe(true);
      } else {
        await expect.poll(async () => Number(await field.getAttribute("data-video-uploads")), { timeout: 30000 }).toBeGreaterThan(1);
        const before = await video.evaluate(media => media.currentTime);
        await expect.poll(() => video.evaluate(media => media.currentTime), { timeout: 30000 }).toBeGreaterThan(before + 0.05);
        await field.getByRole("button", { name: "Pause local video", exact: true }).click();
        await expect(field).toHaveAttribute("data-phase", "paused");
        expect(await video.evaluate(media => media.paused)).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Featured preview overflow").toBe(true);
    }, { viewport: { width, height: width === 1440 ? 1000 : 844 }, reducedMotion });
  }
  } // historical fish/frontier browser scope
  if (base.origin !== canonicalOrigin) await check("missing media /effects/digital-wake", async page => {
    // Digital Wake remains a separate Beta page with an explicit media-unavailable state.
    await page.route(isVideoResource, route => route.fulfill({ status: 404, body: "Smoke: unavailable media" }));
    await page.goto("/effects/digital-wake");
    await expect(page.getByText("VIDEO UNAVAILABLE", { exact: true })).toBeVisible();
    await page.locator("summary").filter({ hasText: "Video & source" }).click();
    await expect(page.getByText("CHOOSE VIDEO", { exact: true })).toBeVisible();
    await page.waitForFunction(() => !!window.__wake);
    const wake = await page.evaluate(() => ({ births: window.__wake.births().flat().length, verified: window.__wake.metrics().sourceVerified }));
    expect(wake).toEqual({ births: 0, verified: false });
  });
  await check("missing media /effects/sediment-reveal", async page => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route("**/material-wave-a/mineral-study.webp", route => route.fulfill({ status: 404, body: "Smoke: unavailable raster" }));
    await page.goto("/effects/sediment-reveal");
    await expect(page.getByTestId("phase")).toHaveText("FALLBACK");
    await expect(page.getByTestId("play")).toBeDisabled();
    await expect(page.getByRole("status", { name: "Material status" })).toContainText(/image|decode/i);
    await expect(page.locator("img[data-source]")).toHaveAttribute("alt", /Original generated raster/);
  });
  if (!legacy) await check("published Bento Duo checkout", async page => {
    await page.goto("/kits/bento-duo");
    await expect(page.getByRole("heading", { name: "Orbit Bento 02", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Foil Reactor", exact: true })).toBeVisible();
    await expect(page.locator("[data-bento-checkout]")).toHaveCount(2);
    for (const link of await page.locator("[data-bento-checkout]").all()) {
      await expect(link).toHaveAttribute("href", "https://bikeshedstudios.gumroad.com/l/dordxw");
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(await page.locator("main a[href]").evaluateAll(links => links.some(a => /\.(zip|tgz)(?:\?|$)/i.test(a.getAttribute("href"))))).toBe(false);
  });
  if (!legacy && !commerce) await check("support destinations", async page => {
    for (const path of ["/", "/about"]) {
      await page.goto(path);
      const links = page.locator('a[href="https://buymeacoffee.com/bikeshedstudios"]');
      expect(await links.count()).toBeGreaterThan(0);
      for (const link of await links.all()) await expect(link).toHaveAttribute("rel", /noopener/);
    }
  });
  if (!legacy) await check("disabled Drops", async page => {
    await page.goto("/drops");
    await expect(page.getByRole("textbox", { name: "Email address" })).toHaveCount(0);
    await expect(page.getByText("Signups are not active yet.", { exact: false })).toBeVisible();
  });
} finally { await browser.close(); }
const report = { schema: 1, suite: "browser", baseUrl: base.origin, commit: values.commit, digest: values.digest, media: values.media, featuredMedia: featured || operations ? featuredMedia : null, checkedAt: new Date().toISOString(), passed: checks.every(c => c.passed), checks };
if (values.report) writeFileSync(values.report, JSON.stringify(report, null, 2) + "\n");
for (const check of checks) console.log(`${check.passed ? "PASS" : "FAIL"} ${check.name}${check.error ? `: ${check.error}` : ""}`);
process.exitCode = report.passed ? 0 : 1;
