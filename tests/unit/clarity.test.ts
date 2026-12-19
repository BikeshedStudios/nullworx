import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EVIDENCE, PILOT, PROBLEM, SCENARIO } from "../../content/phosphor/clarity";
import {
  PILOT_DIRECT_HREF,
  PILOT_FIELD_LIMITS,
  SCENARIO_INITIAL_SLOTS,
  SCENARIO_PRIOR_OUTCOMES,
  buildPilotBrief,
  pilotDirectHref,
  priorOutcome,
  scenarioCompleteness,
  scenarioTiming,
} from "../../lib/phosphor/clarity";
import { reviewReadiness } from "../../lib/phosphor/observation-demo";

describe("PHOSPHOR 08 clarity scenario fixtures", () => {
  it("keeps the accepted synthetic observation fixture intact", () => {
    expect(SCENARIO_INITIAL_SLOTS).toEqual([true, true, false, true, true, true, true, false, true, true, true, true]);
    expect(scenarioCompleteness()).toEqual({ expected: 12, received: 10, missing: 2, percent: 83 });
  });

  it("recalculates completeness when a visitor toggles a reading", () => {
    const next = [...SCENARIO_INITIAL_SLOTS];
    next[0] = false;
    expect(scenarioCompleteness(next)).toEqual({ expected: 12, received: 9, missing: 3, percent: 75 });
    expect(scenarioCompleteness(SCENARIO_INITIAL_SLOTS)).toEqual({ expected: 12, received: 10, missing: 2, percent: 83 });
  });

  it("separates observed, received and available times", () => {
    expect(scenarioTiming()).toMatchObject({
      observed: "09:14:00",
      received: "09:14:02",
      available: "09:14:05",
      receiptLag: 2,
      availabilityLag: 3,
    });
  });

  it("computes the reference uncertainty band accurately at n = 24", () => {
    const band = priorOutcome(24);
    expect(band.estimate).toBe(1.84);
    expect(band.stopRule).toBe(1.6);
    expect(band.low).toBeCloseTo(1.84 - 1.96 * 0.42 / Math.sqrt(24), 10);
    expect(band.high).toBeCloseTo(1.84 + 1.96 * 0.42 / Math.sqrt(24), 10);
    expect(band.lowText).toBe("1.67");
    expect(band.highText).toBe("2.01");
    expect(band.crossesStopRule).toBe(false);
    expect(band.verdict).toBe("Stays above the stop rule — worth review");
  });

  it("shows the prior small-sample readout becoming inconclusive", () => {
    const band = priorOutcome(8);
    expect(band.lowText).toBe("1.55");
    expect(band.highText).toBe("2.13");
    expect(band.crossesStopRule).toBe(true);
    expect(band.verdict).toBe("Includes the stop rule — inconclusive");
    expect(SCENARIO_PRIOR_OUTCOMES.map(row => row.n)).toEqual([8, 24]);
  });

  it("keeps review readiness tied to all three handoff elements", () => {
    expect(reviewReadiness({ limits: true, receipts: true, reviewer: true })).toEqual({
      complete: true,
      missing: [],
      present: 3,
      total: 3,
    });
    expect(reviewReadiness({ limits: true, receipts: true, reviewer: false })).toEqual({
      complete: false,
      missing: ["reviewer"],
      present: 2,
      total: 3,
    });
  });

  it("pins the public RoomOps schematic and the clarity composition", () => {
    const hash = createHash("sha256")
      .update(readFileSync("assets/phosphor/clarity/roomops-public-schematic.webp"))
      .digest("hex");
    expect(hash).toBe("76510a8e4dda17deb0d15a7779528f52398c4fbc4c55259970e11005e91cef8f");
    const page = readFileSync("app/page.tsx", "utf8");
    for (const name of ["ClarityProblem", "ClarityScenario", "ClarityEvidence", "ClarityPilot", "Resolution07"]) {
      expect(page).toContain(name);
    }
    expect(page).toContain("<SubmergedEnvironment glass=\"refract\" ending=\"a\" liquidGlass>");
    expect(page).not.toContain("EditorialObservation05");
    expect(page).not.toContain("<Systems />");
    expect(page).not.toContain("PurposeChapter06");
  });

  it("keeps the four-step scenario, three-layer evidence and public funded-pilot proposition", () => {
    expect(SCENARIO.steps.map(step => step.id)).toEqual(["healthy", "qualify", "test", "review"]);
    expect(SCENARIO.steps.map(step => step.panelId)).toEqual([
      "evidence-healthy",
      "evidence-qualify",
      "evidence-test",
      "evidence-review",
    ]);
    expect(SCENARIO.steps[1].timingLine).toBe("Observed 09:14:00 · Received 09:14:02 · Available 09:14:05");
    expect(SCENARIO.steps[2].outcomeRows?.map(row => [row.n, row.band])).toEqual([
      [8, "1.55–2.13"],
      [24, "1.67–2.01"],
    ]);
    expect(EVIDENCE.groups.map(group => group.key)).toEqual(["software", "findings", "hypotheses"]);
    expect(EVIDENCE.groups.map(group => group.entries.length)).toEqual([3, 3, 4]);
    expect(PROBLEM.lines.join(" ")).toBe("Healthy on paper. Unknown in the gaps.");
    expect(PILOT.mechanics).toHaveLength(4);
    expect(PILOT.mechanics.map(mechanic => mechanic.index)).toEqual([
      "01 / SCOPE",
      "02 / DISCOVERY",
      "03 / PILOT",
      "04 / DECISION",
    ]);
    expect(PILOT.mechanics[3].title).toBe("A funded pilot ends with a decision.");
    expect(PILOT.whatItBuys).toContain("research engagement, not a production system or an SLA");
    expect(PILOT.termsNote).toContain("No price list is published here");
  });
});

describe("pilot brief mailto builder", () => {
  it("keeps the approved direct enquiry link exact", () => {
    expect(PILOT_DIRECT_HREF).toBe("mailto:support@nullworx.space?subject=Nullworx%20pilot%20enquiry");
    expect(pilotDirectHref()).toBe(PILOT_DIRECT_HREF);
    expect(pilotDirectHref("pilot@example.test")).toBe("mailto:pilot@example.test?subject=Nullworx%20pilot%20enquiry");
  });

  it("builds a complete, encoded draft without sending anything", () => {
    const brief = buildPilotBrief({
      name: "  Ada  Lovelace ",
      organisation: "  Example\nOps  ",
      decision: "Can a room check cut the time lost at the start of meetings?",
      records: "Room sensor export; reviewer: named operations owner.",
    });
    expect(brief.subject).toBe("Nullworx pilot enquiry — Example Ops");
    expect(brief.href.startsWith("mailto:support@nullworx.space?subject=")).toBe(true);
    expect(brief.href).toContain("&body=");
    const query = new URLSearchParams(brief.href.slice(brief.href.indexOf("?") + 1));
    expect(query.get("subject")).toBe("Nullworx pilot enquiry — Example Ops");
    expect(query.get("body")).toContain("Name: Ada Lovelace");
    expect(query.get("body")).toContain("Organisation: Example Ops");
    expect(query.get("body")).toContain("One decision to test:");
    expect(query.get("body")).toContain("Can a room check cut the time lost at the start of meetings?");
    expect(query.get("body")).toContain("Records available / review owner:");
    expect(query.get("body")).toContain("Nothing was sent by the site.");
    expect(brief.copyText).toContain("Subject: Nullworx pilot enquiry — Example Ops");
    expect(brief.copyText).toContain("Name: Ada Lovelace");
  });

  it("marks an omitted records field instead of inventing one", () => {
    const brief = buildPilotBrief({ name: "Ada", organisation: "Example", decision: "One decision" });
    expect(brief.body).toContain("Records available / review owner:\r\nNot provided yet.");
    expect(brief.subject).toBe("Nullworx pilot enquiry — Example");
  });

  it("bounds input lengths and strips newlines from the subject", () => {
    const brief = buildPilotBrief({
      name: "A".repeat(PILOT_FIELD_LIMITS.name + 40),
      organisation: "Org\r\nInjected\tHeader",
      decision: "D".repeat(PILOT_FIELD_LIMITS.decision + 40),
    });
    expect(brief.subject).toBe("Nullworx pilot enquiry — Org Injected Header");
    expect(brief.body).toContain(`Name: ${"A".repeat(PILOT_FIELD_LIMITS.name)}`);
    expect(brief.body).toContain(`D`.repeat(PILOT_FIELD_LIMITS.decision));
    expect(brief.body).not.toContain("D".repeat(PILOT_FIELD_LIMITS.decision + 1));
  });
});
