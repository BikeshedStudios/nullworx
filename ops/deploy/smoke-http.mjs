#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { createHash } from "node:crypto";
import { resolve4, resolve6 } from "node:dns/promises";
import { get as httpsGet } from "node:https";

export const operationsMode = "operations-loop30";
export const commerceMode = "commerce-no-ascii";
export const commerceIndexPaths = ["/", "/studio", "/studio/services", "/studio/themes/signal", "/studio/themes/press", "/studio/themes/staple", "/studio/docs", "/studio/support", "/about", "/kits/bento-duo"];
export const retiredPaths = ["/effects/ascii-waves", "/effects/refractive-type", "/effects/impossible-material", "/api/effects/visual-frontier/source", "/media/ascii/loop30-v2-807bb27e.mp4"];
export const commercePages = [...commerceIndexPaths, "/privacy", "/licenses", "/drops", "/effects", "/effects/magnetic-focus", "/effects/glyph-morph", "/effects/prism-text", "/effects/digital-wake", "/effects/ashfall-type", "/effects/seam-erosion", "/effects/sediment-reveal"];
export const featuredMode = "ascii-loop30-direct-permission";
export const featuredMedia = JSON.parse(readFileSync(new URL("./ascii-featured-media.json", import.meta.url), "utf8"));
export const featuredSize = 12862251;
export const canonicalOrigin = "https://nullworx.space";
export const effects = ["magnetic-focus", "glyph-morph", "prism-text", "ascii-waves", "digital-wake", "ashfall-type", "seam-erosion", "sediment-reveal", "refractive-type", "impossible-material"];
export const publicPaths = ["/", "/effects", ...effects.map(slug => `/effects/${slug}`), "/kits/bento-duo", "/drops", "/about", "/privacy", "/licenses"];
export const indexablePaths = ["/", "/effects", ...effects.filter(slug => slug !== "digital-wake").map(slug => `/effects/${slug}`), "/kits/bento-duo"];
export const galleryEffects = effects.filter(slug => slug !== "digital-wake");
// Retain strict verification of the inventoried rollback release. New releases
// must satisfy the current commerce/routes contract; no caller-selected bypass.
export const legacyRelease = "697468992c453c9ca9ed93862f35b3089dc67acb";
// Exact inventoried older releases only; this is not a caller-selected bypass.
export const preFrontierReleases = new Set([
  legacyRelease,
  "3f6e6360f0686106886f0bb3f6d2d7303d11ea36",
  "54f7716335468bf171e374278b11bdf946f7a651",
  "7db32651b8226b21851dd3480db9dd688e50b267",
]);
const isFrontierPath = path => /\/effects\/(?:refractive-type|impossible-material)$/.test(path);
export function pathsForRelease(commit, paths) {
  return preFrontierReleases.has(commit) ? paths.filter(path => !isFrontierPath(path)) : paths;
}
const decode = text => text.replaceAll("&amp;", "&").replaceAll("&quot;", '"');
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*["']([^"']*)["']/g)].map(m => [m[1].toLowerCase(), decode(m[2])]));
}
export function metadata(html) {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => attributes(m[0]));
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => attributes(m[0]));
  return {
    canonicals: links.filter(tag => tag.rel === "canonical").map(tag => tag.href),
    robots: metas.filter(tag => ["robots", "googlebot"].includes(tag.name)).map(tag => tag.content).join(", ").toLowerCase(),
  };
}
function invariant(condition, message) { if (!condition) throw new Error(message); }

export async function smoke({ baseUrl, profile = "origin", commit = "", digest = "", asset = null, media = "unavailable" }) {
  invariant(["unavailable", featuredMode, commerceMode, operationsMode].includes(media), "Unsupported media mode");
  const base = new URL(baseUrl);
  invariant(base.pathname === "/" && !base.search && !base.username && !base.password, "Use an origin without credentials, path or query");
  invariant(["origin", "edge"].includes(profile), "profile must be origin or edge");
  invariant(profile !== "edge" || base.origin === canonicalOrigin, "Edge checks require the exact canonical domain");
  invariant(profile !== "origin" || (base.protocol === "http:" && base.hostname === "127.0.0.1"), "Origin checks require an explicit loopback HTTP endpoint (SSH tunnel allowed)");
  const checks = [];
  const operations = media === operationsMode;
  const commerce = operations || media === commerceMode;
  const retired = operations ? retiredPaths.filter(path => path !== featuredMedia.src) : retiredPaths;
  const legacy = commit === legacyRelease;
  const scopedPages = pathsForRelease(commit, publicPaths);
  const pages = commerce ? commercePages : legacy ? scopedPages.filter(path => path === "/" || path === "/effects" || path.startsWith("/effects/")) : scopedPages;
  const scopedIndex = pathsForRelease(commit, indexablePaths);
  const submittedPaths = commerce ? commerceIndexPaths : legacy ? scopedIndex.filter(path => path !== "/kits/bento-duo") : scopedIndex;
  const request = path => fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(15000), headers: { "User-Agent": "Nullworx-production-smoke/1" } });
  async function check(name, fn) {
    try { await fn(); checks.push({ name, passed: true }); }
    catch (error) { checks.push({ name, passed: false, error: error.message }); }
  }
  function security(response) {
    for (const [name, value] of Object.entries({
      "x-content-type-options": "nosniff", "x-frame-options": "DENY",
      "referrer-policy": "strict-origin-when-cross-origin",
    })) invariant(response.headers.get(name) === value, `Missing/incorrect ${name}`);
    for (const directive of ["camera=()", "microphone=()", "geolocation=()", "payment=()"])
      invariant(response.headers.get("permissions-policy")?.includes(directive), `Missing Permissions-Policy ${directive}`);
    invariant(!response.headers.has("x-powered-by"), "X-Powered-By leaks runtime");
    if (profile === "edge") invariant(/max-age=(\d+)/i.exec(response.headers.get("strict-transport-security") || "")?.[1] >= 31536000, "Missing one-year HSTS");
  }
  for (const path of pages) await check(`page ${path}`, async () => {
    const response = await request(path);
    if (profile === "edge" && path === "/effects/digital-wake") {
      invariant(response.status === 404, "Experimental route must stay blocked at the public edge");
      invariant(/noindex/.test(response.headers.get("x-robots-tag") || ""), "Blocked experimental route needs noindex");
      return;
    }
    invariant(response.status === 200, `HTTP ${response.status}`);
    invariant(response.headers.get("content-type")?.includes("text/html"), "Not HTML");
    security(response);
    const html = await response.text();
    const meta = metadata(html);
    if (commerce) {
      for (const tag of html.matchAll(/<a\b[^>]*>/gi)) {
        const href = attributes(tag[0]).href;
        if (!href) continue;
        const target = new URL(href, canonicalOrigin);
        invariant(target.origin !== canonicalOrigin || !retired.includes(target.pathname.replace(/\/$/, "")), `Link to retired URL: ${href}`);
      }
    }
    const expected = path === "/" ? [canonicalOrigin, `${canonicalOrigin}/`] : [`${canonicalOrigin}${path}`];
    invariant(meta.canonicals.length === 1 && expected.includes(meta.canonicals[0]), `Incorrect canonical: ${meta.canonicals.join(",")}`);
    if ((commerce ? commerceIndexPaths : indexablePaths).includes(path)) {
      invariant(/\bindex\b/.test(meta.robots) && !/noindex|nofollow|none/.test(meta.robots), `Public page robots: ${meta.robots}`);
      invariant(!/noindex|nofollow|none/i.test(response.headers.get("x-robots-tag") || ""), "Public page X-Robots-Tag blocks indexing");
    } else {
      invariant(/\bnoindex\b/.test(meta.robots), "Beta must remain noindex");
      if (path === "/effects/digital-wake") {
        invariant(/EXPERIMENTAL \/ BETA|Beta/.test(html), "Beta label missing");
        invariant(!html.includes('type="application/ld+json"'), "Beta must not have structured-data promotion");
      }
    }
    invariant(/<h1\b/i.test(html), "Missing H1");
    if (commerce && commerceIndexPaths.includes(path) && path !== "/kits/bento-duo") {
      invariant(/Shopify/i.test(html), "Commerce content missing");
      invariant(!/href=["']\/effects(?:["'/#?])/.test(html), "Legacy effects promoted on commerce page");
      invariant(!/href=["']\/kits\/signature-hero/.test(html), "Legacy kit promoted on commerce page");
    }
    if (operations && path === "/") {
      invariant(/data-phosphor-hero/.test(html) && /data-aquatic-wordmark/.test(html), "Missing aquatic opening");
      invariant(html.includes('href="/studio"') && html.includes('href="mailto:support@nullworx.space?subject=Nullworx%20pilot%20enquiry"'), "Missing contact or commerce path");
      for (const stage of ["observe", "qualify", "test", "review"]) invariant(html.includes(`id="evidence-${stage}"`), "Missing method stage");
      invariant(!/(?:https?:\/\/)?(?:localhost|127\.0\.0\.1)(?::\d+)?|<iframe|\/home\/[A-Za-z0-9._-]+\//i.test(html), "Preview or local material in home");
    }
    if (commerce && !operations && path === "/") {
      for (const id of ["signal", "press", "staple"]) invariant(html.includes(`/studio/themes/${id}`) && html.includes(`https://${id}.nullworx.space/`), `Theme ${id} missing`);
      invariant(html.includes('/studio/services') && html.includes('live-storefronts'), "Viewer or services missing");
      invariant(!/<canvas\b|<video\b/i.test(html), "Legacy render surface on homepage");
    }
    if (!commerce && path === "/effects") for (const slug of galleryEffects.filter(slug => pathsForRelease(commit, [`/effects/${slug}`]).length)) invariant(html.includes(`/effects/${slug}`), `Gallery lacks ${slug}`);
    if (path === "/kits/bento-duo") {
      invariant(html.includes("Orbit Bento 02") && html.includes("Foil Reactor"), "Both approved kits required");
      invariant(html.includes('href="https://bikeshedstudios.gumroad.com/l/dordxw"'), "Verified checkout missing");
      invariant(!/href=["'][^"']*\.(zip|tgz)(?:[?"'])/i.test(html), "Private delivery archive linked publicly");
    }
  });
  if (asset) await check("release asset", async () => {
    invariant(asset.path.startsWith("/_next/static/") && !asset.path.includes(".."), "Invalid immutable asset path");
    const response = await request(asset.path);
    invariant(response.status === 200, `Asset HTTP ${response.status}`);
    const hash = createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex");
    invariant(hash === asset.sha256, "Target serves different build bytes");
    invariant(/immutable/.test(response.headers.get("cache-control") || ""), "Build asset is not immutable");
  });
  await check("sitemap", async () => {
    const response = await request("/sitemap.xml");
    invariant(response.status === 200, `HTTP ${response.status}`);
    invariant(response.headers.get("content-type")?.includes("xml"), "Not XML");
    const xml = await response.text();
    invariant(/<urlset\b/.test(xml), "Expected urlset sitemap");
    const locations = [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m => new URL(decode(m[1].trim())));
    for (const path of submittedPaths) invariant(locations.some(url => url.pathname === path && url.origin === canonicalOrigin), `Sitemap lacks ${path}`);
    invariant(locations.length === submittedPaths.length && locations.every(url => submittedPaths.includes(url.pathname)), `Sitemap must contain exactly ${submittedPaths.length} approved URLs; Beta/private routes excluded`);
    invariant(locations.length === new Set(locations.map(url => url.href)).size, "Duplicate sitemap locations");
    invariant(locations.every(url => url.origin === canonicalOrigin && !url.search && !/^\/(lab|tools|downloads)(\/|$)/.test(url.pathname)), "Sitemap includes noncanonical/private URL");
  });
  await check("robots", async () => {
    const response = await request("/robots.txt");
    invariant(response.status === 200, `HTTP ${response.status}`);
    invariant(response.headers.get("content-type")?.includes("text/plain"), "Not plain text");
    const body = await response.text();
    invariant(/^User-agent:\s*\*\s*$/im.test(body), "No default crawler policy");
    invariant(!/^Disallow:\s*\/\s*$/im.test(body), "Global crawl disallow");
    invariant(/^Disallow:\s*\/lab\/?\s*$/im.test(body), "Lab crawl rule missing");
    invariant(new RegExp(`^Sitemap:\\s*${canonicalOrigin.replaceAll(".", "\\.")}/sitemap\\.xml\\s*$`, "im").test(body), "Sitemap declaration incorrect");
  });
  for (const path of ["/lab/forge-factory-01", "/effects/nullworx-missing-effect", "/nullworx-smoke-missing-page"]) await check(`noindex ${path}`, async () => {
    const response = await request(path);
    invariant(response.status === (path.startsWith("/lab/") && profile === "origin" ? 200 : 404), `HTTP ${response.status}`);
    const meta = metadata(await response.text());
    invariant(/noindex/.test(meta.robots) || /noindex/i.test(response.headers.get("x-robots-tag") || ""), "Missing noindex");
    if (path.startsWith("/lab/")) invariant(/noindex/i.test(response.headers.get("x-robots-tag") || ""), "Lab header lacks noindex");
  });
  if (commerce) for (const path of retired) await check(`retired ${path}`, async () => {
    const response = await request(path);
    invariant([404, 410].includes(response.status), `Retired URL returned ${response.status}`);
  });
  if (operations) {
    for (const [file, hash, mime] of [
      ["film-568bec1e", "568bec1e97673964670ab1ed56c1cd463e37780a8f137e719b62416729454bf3", "video/mp4"],
      ["poster-34fd7850", "34fd7850074b8bda3d4d4d40b4cf2eae616bb19d8d55c905bb35a2e1b43b669a", "image/webp"],
    ]) await check("aquarium " + file, async () => {
      const url = new URL("/media/studio/" + file, base);
      const response = await request(url);
      invariant(response.status === 200 && response.headers.get("content-type") === mime, "Missing aquarium asset");
      invariant(createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex") === hash, "Aquarium checksum");
      const range = await fetch(url, {headers:{Range:"bytes=0-31"}, redirect:"manual", signal:AbortSignal.timeout(10000)});
      invariant(range.status === 206 && (await range.arrayBuffer()).byteLength === 32, "Aquarium range");
    });
    await check("non-public review paths excluded", async () => {
      if (profile === "edge") {
        for (const path of ["/tools/fin-editor-012.html", "/kits/signature-hero", "/lab/design-dna"]) {
          invariant((await request(path)).status === 404, "Review interface publicly accessible: " + path);
        }
      }
    });
  }
  if (media === featuredMode || operations) {
    await check("featured media HEAD", async () => {
      const response = await fetch(new URL(featuredMedia.src, base), { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(15000) });
      invariant(response.status === 200, `Featured HEAD HTTP ${response.status}`);
      invariant(response.headers.get("content-type")?.split(";")[0] === "video/mp4", "Featured media MIME differs");
      invariant(Number(response.headers.get("content-length")) === featuredSize, "Featured media size differs");
      invariant(response.headers.get("accept-ranges") === "bytes", "Featured media does not advertise byte ranges");
      invariant(/public/.test(response.headers.get("cache-control") || "") && /max-age=31536000/.test(response.headers.get("cache-control") || "") && /immutable/.test(response.headers.get("cache-control") || ""), "Versioned media immutable cache missing");
    });
    await check("featured media Range", async () => {
      const response = await fetch(new URL(featuredMedia.src, base), { redirect: "manual", headers: { Range: "bytes=0-1023" }, signal: AbortSignal.timeout(15000) });
      invariant(response.status === 206, `Featured Range HTTP ${response.status}`);
      invariant(response.headers.get("content-range") === `bytes 0-1023/${featuredSize}`, "Featured Content-Range differs");
      invariant(response.headers.get("content-type")?.split(";")[0] === "video/mp4", "Range MIME differs");
      invariant((await response.arrayBuffer()).byteLength === 1024, "Incorrect Range payload");
    });
    await check("featured media checksum", async () => {
      const response = await request(featuredMedia.src);
      invariant(response.status === 200, `Featured GET HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      invariant(bytes.length === featuredSize && createHash("sha256").update(bytes).digest("hex") === featuredMedia.sha256, "Served media bytes differ from approved video");
    });
    await check("unpublished media paths", async () => {
      for (const path of ["/media/ascii/", "/media/ascii/source.mp4", "/media/ascii/loop30-v2-807bb27e.mp4.json", "/media/ascii/../private.json"]) {
        let response = await request(path);
        // Next canonicalizes only this directory slash before returning its 404.
        if (path === "/media/ascii/" && response.status === 308) {
          const target = new URL(response.headers.get("location") || "", base);
          invariant(target.href === new URL("/media/ascii", base).href, "Unexpected media directory redirect");
          response = await request("/media/ascii");
        }
        invariant(response.status === 404, `Unapproved media path exposed: ${path}`);
      }
    });
  }
  if (profile === "edge") {
    for (const [family, resolve] of [[4, resolve4], [6, resolve6]]) await check(`TLS and build IPv${family}`, async () => {
      let addresses;
      try { addresses = await resolve(base.hostname); }
      catch (error) {
        if (family === 6 && ["ENODATA", "ENOTFOUND"].includes(error.code)) return; // AAAA is optional.
        throw error;
      }
      invariant(addresses.length > 0, "No public address");
      const response = await new Promise((accept, reject) => {
        const request = httpsGet(new URL(asset?.path || "/", base), { family, signal: AbortSignal.timeout(15000) }, response => {
          const bytes = [];
          response.on("data", chunk => bytes.push(chunk));
          response.on("error", reject);
          response.on("end", () => accept({ status: response.statusCode, bytes: Buffer.concat(bytes) }));
        });
        request.on("error", reject);
      });
      invariant(response.status === 200, `IPv${family} HTTP ${response.status}`);
      if (asset) invariant(createHash("sha256").update(response.bytes).digest("hex") === asset.sha256, `IPv${family} serves different build bytes`);
    });
    for (const origin of ["http://nullworx.space", "http://www.nullworx.space", "https://www.nullworx.space"]) await check(`redirect ${origin}`, async () => {
      const path = commerce ? "/studio/services?smoke=1" : "/effects/ashfall-type?smoke=1";
      const first = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(15000) });
      invariant([301, 308].includes(first.status), `Non-permanent redirect: ${first.status}`);
      const response = await fetch(origin + path, { signal: AbortSignal.timeout(15000) });
      invariant(response.status === 200 && response.url === canonicalOrigin + path, `Final destination: ${response.status} ${response.url}`);
    });
  }
  return { schema: 1, suite: "http", profile, baseUrl: base.origin, commit, digest, asset, media, featuredMedia: media === featuredMode || operations ? featuredMedia : null, checkedAt: new Date().toISOString(), passed: checks.every(c => c.passed), checks };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({ options: {
    "base-url": { type: "string" }, profile: { type: "string", default: "origin" },
    report: { type: "string" }, commit: { type: "string", default: "" }, digest: { type: "string", default: "" },
    "asset-path": { type: "string" }, "asset-sha256": { type: "string" }, media: { type: "string", default: "unavailable" },
  } });
  if (Boolean(values["asset-path"]) !== Boolean(values["asset-sha256"])) throw new Error("Supply both asset path and SHA256");
  const asset = values["asset-path"] ? {path: values["asset-path"], sha256: values["asset-sha256"]} : null;
  const report = await smoke({ baseUrl: values["base-url"], profile: values.profile, commit: values.commit, digest: values.digest, asset, media: values.media });
  if (values.report) writeFileSync(values.report, JSON.stringify(report, null, 2) + "\n");
  for (const check of report.checks) console.log(`${check.passed ? "PASS" : "FAIL"} ${check.name}${check.error ? `: ${check.error}` : ""}`);
  process.exitCode = report.passed ? 0 : 1;
}
