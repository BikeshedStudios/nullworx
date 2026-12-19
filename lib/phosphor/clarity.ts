/**
 * Deterministic fixtures for PHOSPHOR 08 — CLARITY.
 *
 * Everything here is a synthetic, bounded scenario. It is not a product API,
 * a customer result or a live integration. The accepted observation state
 * machines in ./observation-demo.ts are reused unchanged.
 */
import {
  OBSERVATION_DEMO,
  completeness,
  sourceClock,
  uncertaintyBand,
} from "./observation-demo";

export const PILOT_SUBJECT = "Nullworx pilot enquiry";

export function pilotDirectHref(email = "support@nullworx.space") {
  return `mailto:${email}?subject=Nullworx%20pilot%20enquiry`;
}

export const PILOT_DIRECT_HREF = pilotDirectHref();

/** Bounded entry limits so the generated mailto: URL stays practical. */
export const PILOT_FIELD_LIMITS = {
  name: 120,
  organisation: 120,
  decision: 600,
  records: 600,
} as const;

export const SCENARIO_INITIAL_SLOTS = [...OBSERVATION_DEMO.present] as boolean[];

/** The same 09:14 observation used by the accepted source-clock fixture. */
export function scenarioTiming() {
  return sourceClock(2, 5);
}

export function scenarioCompleteness(present: readonly boolean[] = SCENARIO_INITIAL_SLOTS) {
  return completeness(present);
}

/** Synthetic prior-readout sizes shown beside the PROOF demonstration. */
export const PRIOR_SAMPLE_SIZES = [8, 24] as const;

export type PriorOutcome = ReturnType<typeof priorOutcome>;

export function priorOutcome(sampleCount: number) {
  const band = uncertaintyBand(sampleCount);
  return {
    ...band,
    lowText: band.low.toFixed(2),
    highText: band.high.toFixed(2),
    verdict: band.crossesStopRule
      ? "Includes the stop rule — inconclusive"
      : "Stays above the stop rule — worth review",
  };
}

export const SCENARIO_PRIOR_OUTCOMES = PRIOR_SAMPLE_SIZES.map(priorOutcome);

export type PilotBriefInput = {
  name?: string;
  organisation?: string;
  decision?: string;
  records?: string;
};

export type PilotBrief = {
  subject: string;
  body: string;
  copyText: string;
  href: string;
};

function cleanMultiline(value: string | undefined, maxLength: number) {
  return (value ?? "").replace(/\r\n?/g, "\n").trim().slice(0, maxLength);
}

function cleanSingleLine(value: string | undefined, maxLength: number) {
  return cleanMultiline(value, maxLength).replace(/\s+/g, " ");
}

/**
 * Build a mailto: draft. The website never sends or stores the brief; the
 * visitor's own mail client is the only transport, and only after they send.
 */
export function buildPilotBrief(
  input: PilotBriefInput,
  email = "support@nullworx.space",
): PilotBrief {
  const name = cleanSingleLine(input.name, PILOT_FIELD_LIMITS.name);
  const organisation = cleanSingleLine(input.organisation, PILOT_FIELD_LIMITS.organisation);
  const decision = cleanMultiline(input.decision, PILOT_FIELD_LIMITS.decision);
  const records = cleanMultiline(input.records, PILOT_FIELD_LIMITS.records);
  const subject = organisation ? `${PILOT_SUBJECT} — ${organisation}` : PILOT_SUBJECT;
  const body = [
    "Hello Nullworx,",
    "",
    `Name: ${name}`,
    `Organisation: ${organisation}`,
    "",
    "One decision to test:",
    decision,
    "",
    "Records available / review owner:",
    records || "Not provided yet.",
    "",
    "This brief was prepared at nullworx.space. Nothing was sent by the site.",
  ].join("\r\n");
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return {
    subject,
    body,
    copyText: `Subject: ${subject}\r\n\r\n${body}`,
    href,
  };
}
