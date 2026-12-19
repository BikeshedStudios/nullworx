export const PURPOSE = {
  kicker: "01 / OUR PURPOSE",
  lines: ["Understand what works.", "Build what matters."],
  support: "We build research tools for teams running complex operations. We start with a decision, check what the records can tell us and test a change before a wider rollout.",
  boundary: "One example · Can a room check cut the time lost at the start of meetings?",
};

export const SYSTEM_ROWS = [
  {
    key: "connect", name: "CONNECT", role: "Data intake", stage: "qualify",
    summary: "First, check the records. CONNECT keeps the source and timing of each reading so a missing signal can be distinguished from a healthy device.",
    status: "Research infrastructure", action: "Check for gaps",
    heading: "Room sensor · 09:14", reading: "10 / 12",
    detail: "Two readings are missing. The room’s condition during those gaps is unknown.",
  },
  {
    key: "proof", name: "PROOF", role: "Experiment design", stage: "test",
    summary: "Next, compare meetings with and without a room check. PROOF sets the estimated time saved beside its uncertainty and the team’s minimum useful improvement.",
    status: "Research prototype", action: "Vary the sample size",
    heading: "Estimated saving · minutes", reading: "1.84",
    detail: "With 24 observations the illustrative interval runs from 1.67 to 2.01 minutes. A smaller sample widens it.",
  },
  {
    key: "roomops", name: "RoomOps", role: "Operational handoff", stage: "review",
    summary: "Finally, an operator needs to decide what to do. RoomOps brings device status, incident context and the limits of the evidence together for review.",
    status: "Demonstrator", action: "Review a handoff",
    heading: "Room check · audio", reading: "Unconfirmed",
    detail: "The microphone reports no fault. Someone still needs to check whether a caller can hear the room.",
  },
] as const;
