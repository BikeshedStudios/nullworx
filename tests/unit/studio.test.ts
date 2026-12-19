import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import sitemap from "@/app/sitemap";
import {
  AGENCY,
  BASELINE,
  CASE_FIGURE_FILE,
  CASE_STUDIES,
  CONTACT,
  HERO,
  METHOD,
  SERVICES,
  STUDIO_CONTACT,
  TRIAL,
  briefMailto,
} from "@/lib/studio/content";

describe("studio portfolio content invariants", () => {
  it("ships exactly three labelled case studies with evidence and limits", () => {
    expect(CASE_STUDIES).toHaveLength(3);
    expect(new Set(CASE_STUDIES.map((study) => study.id)).size).toBe(3);

    for (const study of CASE_STUDIES) {
      expect(study.evidence.length, study.id).toBeGreaterThanOrEqual(4);
      expect(study.limits.length, study.id).toBeGreaterThan(80);
      expect(study.summary.length, study.id).toBeGreaterThan(80);
      const path = CASE_FIGURE_FILE[study.figure.asset];
      expect(path, study.id).toMatch(/^app\/studio\/assets\/[a-z0-9-]+\.webp$/);
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size, path).toBeGreaterThan(1_000);
    }
  });

  it("labels internal products honestly and never invents client work", () => {
    const sikt = CASE_STUDIES.find((study) => study.id === "sikt");
    const nullworx = CASE_STUDIES.find((study) => study.id === "nullworx");
    const frame = CASE_STUDIES.find((study) => study.id === "frame");
    expect(sikt?.status).toContain("not published");
    expect(nullworx?.status).toBe("Live product");
    expect(frame?.status).toContain("not deployed");
    expect(sikt?.limits).toContain("not approved");
    expect(frame?.limits).toContain("not deployed");
  });

  it("submits the commerce portfolio in the public sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toHaveLength(10);
    expect(urls).toContain("https://nullworx.space/studio");
  });

  it("uses the published nullworx.space address and a well-formed mailto", () => {
    expect(STUDIO_CONTACT.email).toMatch(/^[a-z0-9._%+-]+@nullworx\.space$/);
    const mailto = briefMailto();
    expect(mailto.startsWith(`mailto:${STUDIO_CONTACT.email}?subject=`)).toBe(true);
    expect(decodeURIComponent(mailto.split("subject=")[1]!)).toContain("Bounded brief");
  });

  it("offers quotation-based pricing and a bounded paid trial", () => {
    expect(TRIAL.title).toBe("Paid trial assignment");
    expect(TRIAL.text.toLowerCase()).toContain("quotation");
    expect(TRIAL.text.toLowerCase()).toContain("paid trial");
    expect(TRIAL.cta.toLowerCase()).toContain("trial");
    expect(HERO.eyebrow).not.toContain("PORTFOLIO 01");
    const page = readFileSync("app/studio/page.tsx", "utf8");
    expect(page).not.toContain("Candidate page");
    expect(page).not.toContain("owner review");
    expect(page).toContain("TRIAL");
  });

  it("bounds every service with deliverables and a written-scope boundary", () => {
    expect(SERVICES).toHaveLength(4);
    for (const service of SERVICES) {
      expect(service.deliverables.length, service.id).toBeGreaterThanOrEqual(4);
      expect(service.boundary.length, service.id).toBeGreaterThan(40);
    }
    expect(AGENCY.title).toBe("Agency subcontracting");
    expect(METHOD).toHaveLength(4);
    expect(CONTACT.steps).toHaveLength(3);
    expect(BASELINE).toHaveLength(3);
  });

  it("does not route studio inquiries to merchant theme support", () => {
    const serialized = JSON.stringify({ CASE_STUDIES, SERVICES, CONTACT }).toLowerCase();
    expect(serialized).not.toContain("nullworx.space/support");
    expect(serialized).not.toContain("support form");
  });

  it("does not contain the banned commercial-claim phrases", () => {
    const serialized = JSON.stringify({ CASE_STUDIES, SERVICES, CONTACT, AGENCY }).toLowerCase();
    for (const banned of [
      "best-in-class",
      "guaranteed",
      "100% success",
      "award-winning",
      "testimonial",
      "number one",
      "#1",
      "world-class",
    ]) {
      expect(serialized, banned).not.toContain(banned);
    }
  });

  it("keeps figures out of the reviewed public-asset allowlist", () => {
    expect(existsSync("public/studio")).toBe(false);
    for (const file of Object.values(CASE_FIGURE_FILE)) {
      expect(file.startsWith("public/"), file).toBe(false);
    }
  });

  it("declares the commercial studio route as an indexable server component", () => {
    const page = readFileSync("app/studio/page.tsx", "utf8");
    expect(page).not.toContain('"use client"');
    expect(page).not.toContain("noIndex: true");
    expect(page).not.toContain("noFollow: true");
    expect(page).toContain('path: "/studio"');

    const config = readFileSync("next.config.ts", "utf8");
    expect(config).not.toContain('source: "/studio"');
  });
});
