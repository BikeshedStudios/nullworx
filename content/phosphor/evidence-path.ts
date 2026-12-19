export type EvidenceCodeLine = {
  key: string;
  value: string;
  keyLine?: boolean;
};

export type EvidenceStage = {
  id: string;
  number: string;
  short: string;
  kicker: string;
  title: string;
  body: string;
  meta: string;
  codeLabel: string;
  code: EvidenceCodeLine[];
};

/**
 * Illustrative data-shape pseudocode, not a callable Nullworx API.
 * Wording is grounded in the reviewed CONNECT, PROOF and RoomOps interfaces:
 * temporal separation, evidence class without an aggregate trust score,
 * question/comparator/uncertainty, and "no fault reported" device-signal limits.
 */
export const EVIDENCE_PATH_HEADER = {
  kicker: "03 / OUR METHOD",
  title: "From signal to evidence.",
  lede:
    "Try a meeting-room pilot. Follow a sensor reading, check for gaps, then see how much evidence a team would need before introducing a room check.",
  codeNote:
    "These four examples use synthetic data. Each control changes a local calculation. No customer data or live equipment is connected.",
} as const;

export const EVIDENCE_PATH_STAGES: EvidenceStage[] = [
  {
    id: "observe",
    number: "01",
    short: "OBSERVE",
    kicker: "OBSERVATION / DATA INTAKE",
    title: "Observe the signal.",
    body:
      "A sensor checked the microphone at 09:14. Change the delays to see when that reading would have been available to the operator.",
    meta: "SOURCE + TIME BEFORE INTERPRETATION",
    codeLabel: "OBSERVE",
    code: [
      { key: "signal", value: "sensor · event · export" },
      { key: "record", value: "value + observed time + source", keyLine: true },
      { key: "provenance", value: "source artifact + adapter version" },
    ],
  },
  {
    id: "qualify",
    number: "02",
    short: "QUALIFY",
    kicker: "QUALIFICATION / PROVENANCE",
    title: "Qualify the record.",
    body:
      "The sensor reports every five seconds. Toggle the twelve readings in a minute. A missing reading leaves a gap. By contrast, a device that only reports faults can be quiet by design.",
    meta: "EVIDENCE CLASS / NO AGGREGATE TRUST SCORE",
    codeLabel: "QUALIFY",
    code: [
      { key: "availability", value: "observed · received · available" },
      { key: "basis", value: "recorded, or unknown" },
      { key: "limits", value: "gaps + cadence + supportable use", keyLine: true },
    ],
  },
  {
    id: "test",
    number: "03",
    short: "TEST",
    kicker: "RESEARCH / EVALUATION",
    title: "Test the question.",
    body:
      "Would the check save at least 1.6 minutes per meeting? Keep the average and spread fixed and vary the sample size. If the interval includes the threshold, the team still has reason to be uncertain.",
    meta: "RESULT + UNCERTAINTY",
    codeLabel: "TEST",
    code: [
      { key: "question", value: "comparator + measure + stop rule" },
      { key: "result", value: "estimate + uncertainty", keyLine: true },
      { key: "challenge", value: "thresholds · failed inference" },
    ],
  },
  {
    id: "review",
    number: "04",
    short: "REVIEW",
    kicker: "EVIDENCE / REVIEWED DECISIONS",
    title: "Keep the decision with a person.",
    body:
      "A quiet microphone alert cannot tell us whether the call worked. Remove a piece of the handoff to see what the reviewer still needs. A complete record leaves the decision with that person.",
    meta: "REVIEWED HANDOFF",
    codeLabel: "REVIEW",
    code: [
      { key: "artifact", value: "finding + limits + receipts" },
      { key: "reviewer", value: "named owner" },
      { key: "decision", value: "recorded with its rationale", keyLine: true },
    ],
  },
];
