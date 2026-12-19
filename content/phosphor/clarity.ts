import {
  SCENARIO_PRIOR_OUTCOMES,
  scenarioCompleteness,
  scenarioTiming,
} from "@/lib/phosphor/clarity";

const completenessNow = scenarioCompleteness();
const timingNow = scenarioTiming();

export const PROBLEM = {
  kicker: "01 / THE PROBLEM",
  lines: ["Healthy on paper.", "Unknown in the gaps."],
  support:
    "Nullworx can run a bounded, read-only operational pilot for teams when the records do not match the dashboard. We separate what was recorded from what was assumed, test one change against a comparator, and leave the decision with your team.",
  boundary:
    "Bounded reference scenario · a 09:14 meeting-room check. The room is one example, not our market; transfer to other recurring handovers is an unproven hypothesis.",
  primary: { href: "#systems-title", label: "Follow the incident" },
  secondary: { href: "#pilot-title", label: "Funded pilots" },
} as const;

export type ScenarioStep = {
  id: "healthy" | "qualify" | "test" | "review";
  panelId: string;
  tabLabel: string;
  tabMeta: string;
  layer: string;
  maturity: string;
  title: string;
  body: string;
  visualRows: readonly { label: string; value: string }[];
  timingLine?: string;
  outcomeRows?: readonly { n: number; band: string; verdict: string }[];
  note: string;
  nextLink?: { label: string; href: string };
};

export const SCENARIO = {
  kicker: "02 / ONE SCENARIO",
  title: "One incident. Three layers.",
  lede:
    "A meeting room looks ready at 09:14. Follow the record through CONNECT, PROOF and RoomOps. Every number is synthetic; each control changes one local calculation.",
  boundary:
    "Bounded reference scenario · meeting-room handover. Other operational settings are hypotheses, not delivered integrations.",
  roomCredit:
    "Illustrative RoomOps schematic · synthetic scenario, not a customer site.",
  technicalSummary: "Technical inspection — timing, data shapes and calculation rules",
  technicalIntro:
    "Optional. The fixture reuses the accepted observation sequence: a source clock, twelve five-second slots, a fixed uncertainty model and a three-part handoff record. It is not a public API and it is not connected to live equipment.",
  technicalRows: [
    {
      layer: "CONNECT",
      rule: "record = value + observed time + received time + available time + source artifact.",
      limit: "Completeness = present / expected. No aggregate trust score; missing is not zero.",
    },
    {
      layer: "PROOF",
      rule: "band = estimate ± 1.96 × 0.42 / √n. Estimate fixed at 1.84 minutes; stop rule 1.60.",
      limit: "Normal approximation with a fixed spread. Synthetic intervention history, not a customer result.",
    },
    {
      layer: "RoomOps",
      rule: "handoff = limits + receipts + named reviewer.",
      limit: "Demonstrator view. A microphone health signal cannot confirm that a caller can hear the room.",
    },
  ],
  technicalObserve:
    "Timing example: a sensor checks the microphone at 09:14:00, the record is received at 09:14:02 and becomes available at 09:14:05. Change the delays to see the three times move independently.",
  technicalReceipts:
    "Underlying research: CONNECT-04, PROOF-06, RoomOps 03, EVIDENCE-01, PROOF-HYBRID-01, REUSE-01, CONNECT-06R and OLE-02R. A funded pilot ends with a decision record; this page claims no customer outcome.",
  steps: [
    {
      id: "healthy",
      panelId: "evidence-healthy",
      tabLabel: "Healthy?",
      tabMeta: "RoomOps view",
      layer: "ROOMOPS / APPARENTLY HEALTHY",
      maturity: "Demonstrator · synthetic data",
      title: "09:14. The room says ready.",
      body:
        "A meeting room reports ready for its 09:15 call. The microphone says no fault. Nothing on the operator’s screen says what happened during the two blank slots in its record — yet.",
      visualRows: [
        { label: "Room", value: "Atlas · Floor 01" },
        { label: "Status", value: "Ready for 09:15" },
        { label: "Device", value: "No fault reported" },
        { label: "Record", value: "Not yet checked" },
      ],
      note: "What the operator sees first is a summary, not the whole record.",
      nextLink: { label: "Check the record", href: "#evidence-qualify" },
    },
    {
      id: "qualify",
      panelId: "evidence-qualify",
      tabLabel: "Missing",
      tabMeta: "CONNECT",
      layer: "CONNECT / MISSING OBSERVATIONS",
      maturity: "Research infrastructure · not a production service",
      title: "Ten readings arrived. Two did not.",
      body:
        "The sensor reports every five seconds. Ten of twelve expected readings are present; the gaps at 09:14:10 and 09:14:35 are unknown, not zero. CONNECT keeps observed, received and available times separate. Toggle any reading to see completeness change.",
      visualRows: [
        { label: "Expected", value: "12 readings · 5 s cadence" },
        {
          label: "Present",
          value: `${completenessNow.received} of ${completenessNow.expected} · ${completenessNow.percent}%`,
        },
        { label: "Gaps", value: "09:14:10 · 09:14:35" },
        { label: "During gaps", value: "Unknown" },
      ],
      timingLine: `Observed ${timingNow.observed} · Received ${timingNow.received} · Available ${timingNow.available}`,
      note:
        "Completeness is a count, not a trust score. A missing reading is not a zero and not a healthy device.",
      nextLink: { label: "See prior outcomes", href: "#evidence-test" },
    },
    {
      id: "test",
      panelId: "evidence-test",
      tabLabel: "Outcomes",
      tabMeta: "PROOF",
      layer: "PROOF / PREVIOUS OUTCOMES",
      maturity: "Research prototype · synthetic intervention history",
      title: "A previous test looked promising. How much evidence is enough?",
      body:
        "In the reference scenario, a room check was tried on 24 synthetic meetings. The estimated saving is 1.84 minutes per meeting, with a 95% band of 1.67–2.01. The team’s stop rule: wider rollout only if the band stays above 1.60. Change the sample size to see how quickly the conclusion moves.",
      visualRows: [
        { label: "Previous test", value: "24 synthetic meetings" },
        { label: "Estimate", value: "1.84 min saved / meeting" },
        { label: "95% band", value: "1.67–2.01 min" },
        { label: "Stop rule", value: "Wider rollout if band > 1.60" },
      ],
      outcomeRows: SCENARIO_PRIOR_OUTCOMES.map(outcome => ({
        n: outcome.n,
        band: `${outcome.lowText}–${outcome.highText}`,
        verdict: outcome.verdict,
      })),
      note:
        "The estimate and spread stay fixed; only the sample size changes. This is a synthetic intervention history, not a customer result.",
      nextLink: { label: "Review the handoff", href: "#evidence-review" },
    },
    {
      id: "review",
      panelId: "evidence-review",
      tabLabel: "Review",
      tabMeta: "RoomOps + PROOF",
      layer: "EVALUATION & HUMAN REVIEW / PROOF + ROOMOPS",
      maturity: "Research prototype + demonstrator · synthetic data",
      title: "The band clears the rule. The room is still unconfirmed.",
      body:
        "At 24 observations, the synthetic band stays above the stop rule. But the microphone’s “no fault” signal cannot tell us whether a caller can hear the room. RoomOps puts the finding, its limits and its receipts beside a named reviewer. Remove a record element to see what is still missing.",
      visualRows: [
        { label: "Reference readout", value: "Band clears stop rule at n = 24" },
        { label: "Audio", value: "Unconfirmed" },
        { label: "Device", value: "No fault reported" },
        { label: "Decision", value: "With the named reviewer" },
      ],
      note:
        "The reference readout is n = 24; the sample-size slider is an exploration, not a new result. A complete handoff is the start of review, not the decision. The named reviewer records what happens next.",
      nextLink: { label: "See the funded pilot approach", href: "#pilot-title" },
    },
  ] satisfies readonly ScenarioStep[],
} as const;

export type EvidenceGroup = {
  key: string;
  label: string;
  entries: readonly { term: string; text: string }[];
};

export const EVIDENCE = {
  kicker: "03 / EVIDENCE",
  title: "Evidence, including what argues against us.",
  intro:
    "No customer pilot has been completed. These are separate research baselines, a demonstrator and one synthetic scenario — not a unified production platform.",
  groups: [
    {
      key: "software",
      label: "01 / WORKING SOFTWARE",
      entries: [
        {
          term: "CONNECT-04",
          text:
            "Read-only ingestion baseline. 131 local tests; preserves source identity and timing. Not a production service.",
        },
        {
          term: "PROOF-06",
          text:
            "Receipts, ledger and paired-analysis workbench. 127 local tests. Not independent scientific validation.",
        },
        {
          term: "RoomOps 03",
          text:
            "Synthetic handover demonstrator. 198 local tests. Not a monitoring product.",
        },
      ],
    },
    {
      key: "findings",
      label: "02 / RESEARCH FINDINGS",
      entries: [
        {
          term: "EVIDENCE-01",
          text:
            "In a four-arm holdout on one IT-service-management task, CONNECT qualification and PROOF-style verification did not improve accuracy over conventional computation. The verifier corrected no answer.",
        },
        {
          term: "PROOF-HYBRID-01",
          text:
            "Independent verification was equivalent with less complexity. Receipts bind integrity, not correctness.",
        },
        {
          term: "REUSE-01",
          text:
            "Selective reuse of PROOF components produced no measured correctness or resource advantage.",
        },
      ],
    },
    {
      key: "hypotheses",
      label: "03 / UNPROVEN HYPOTHESES",
      entries: [
        {
          term: "Handover brief",
          text:
            "Whether a source-traceable handover brief reduces time to first substantive action without increasing rework.",
        },
        {
          term: "Transfer",
          text:
            "Whether the method transfers beyond meeting rooms to other recurring handovers such as field service, incident triage or scheduling.",
        },
        {
          term: "Operational learning",
          text:
            "Whether RoomOps improves operator response, or structured operational learning improves repair work. OLE-02R is a frozen protocol with no runs.",
        },
        {
          term: "Demand",
          text:
            "Whether any customer will fund and validate a pilot. No customer outcome exists yet.",
        },
      ],
    },
  ] satisfies readonly EvidenceGroup[],
  foot:
    "Claim ceiling: no customer results, savings, ROI, production readiness or supported integrations are claimed. A funded pilot ends with a decision record.",
  methodologyNote:
    "Local suite counts (131 / 127 / 198) are developer-authored checks recorded in the 2026-12-18 capability review; not customer validation or independent scientific review.",
} as const;

export type PilotMechanic = {
  index: string;
  title: string;
  body: string;
};

export const PILOT = {
  kicker: "04 / FUNDED PILOT",
  title: "Fund a bounded test, not a platform.",
  lede:
    "Start with one decision that keeps your team guessing. We will tell you whether a funded pilot is the right next step — and what would make us stop.",
  directLabel: "Discuss a pilot",
  emailNote: "support@nullworx.space",
  mechanics: [
    {
      index: "01 / SCOPE",
      title: "One decision. One workflow. Named owners.",
      body:
        "A sponsor, an operational owner and a reviewer. If an existing tool serves better, we say so and stop.",
    },
    {
      index: "02 / DISCOVERY",
      title: "Start with discovery.",
      body:
        "We map the workflow and records, design the measurement and deliver a written go/no-go.",
    },
    {
      index: "03 / PILOT",
      title: "A bounded test, only if discovery supports it.",
      body:
        "A read-only data path, a source-traceable handover brief and a matched comparison, ending with a decision readout.",
    },
    {
      index: "04 / DECISION",
      title: "A funded pilot ends with a decision.",
      body:
        "What the evidence supports, what it does not, and whether to proceed. A no-go is a valid result.",
    },
  ] satisfies readonly PilotMechanic[],
  whatItBuys:
    "You get a decision record: what the evidence supports, what it does not, and whether to proceed. A pilot is a research engagement, not a production system or an SLA.",
  termsNote:
    "No price list is published here. Scope and evidence limits are agreed in writing.",
  accountability:
    "Nullworx is the operational research practice of Bikeshed Studios, Sweden. Our Shopify studio is a separate practice. We publish negative findings, label synthetic data, and do not present research baselines as production software.",
  form: {
    title: "Prepare a pilot brief",
    intro:
      "Nothing is sent or stored by this page. Fill in what you can; we will prepare an email draft. Your mail app opens only when you choose.",
    nameLabel: "Name",
    organisationLabel: "Organisation",
    decisionLabel: "One decision you want to test",
    decisionHint: "A short sentence is enough. Required.",
    recordsLabel: "What records exist today, and who would review the result?",
    recordsHint: "Optional. Do not include confidential data, personal data about others, credentials or recordings.",
    submitLabel: "Prepare email draft",
    draftLabel: "Open email draft",
    copyLabel: "Copy brief",
    draftReady:
      "Draft ready. Open it in your mail app; nothing is sent until you send it.",
    copyReady: "Brief copied to clipboard.",
    copyFailed:
      "Copy is unavailable in this browser. Open the draft and copy it from your mail app.",
    requiredNote: "Fields marked * are required.",
    validationError: "Please complete the required fields.",
    nameRequired: "Enter your name.",
    organisationRequired: "Enter your organisation.",
    decisionRequired: "Describe the decision in at least 4 characters.",
  },
} as const;
