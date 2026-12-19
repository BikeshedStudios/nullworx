/**
 * Editorial annotations for the accepted observation sequence.
 *
 * These are short glosses written from the approved PHOSPHOR 03/04 stage
 * bodies and data shapes. They add no operational claim and describe no
 * callable interface. The annotated code remains illustrative pseudocode.
 */
export const OBSERVATION_LINE_NOTES: Record<string, Record<string, string>> = {
  observe: {
    signal: "A sensor, event or export arrives with a source and a time.",
    record: "What was observed, what was received and when it became available stay separate.",
    provenance: "The source artifact and adapter version travel with the record.",
  },
  qualify: {
    availability: "Observed, received and available are distinct times.",
    basis: "The evidence class is recorded, or marked unknown.",
    limits: "Name the gaps, cadence and supportable use. There is no aggregate trust score.",
  },
  test: {
    question: "Place the comparator, measure and stop rule beside the result.",
    result: "An estimate carries its uncertainty.",
    challenge: "A challenge can change the conclusion; a favourable estimate is not proof by itself.",
  },
  review: {
    artifact: "The finding, its limits and its receipts travel together.",
    reviewer: "A named owner receives the record.",
    decision: "The decision is reviewed, not inferred, and its rationale is recorded.",
  },
};

export function observationLineNote(stageId: string, lineKey: string) {
  return OBSERVATION_LINE_NOTES[stageId]?.[lineKey] ?? "";
}
