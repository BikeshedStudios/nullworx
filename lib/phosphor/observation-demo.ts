/**
 * Deterministic interactive demonstrations for PHOSPHOR 08.
 *
 * These are explicitly synthetic fixtures that illustrate the accepted
 * Observe / Qualify / Test / Review data shapes. They are not a product API
 * and they must not be read as measurements of a customer, sensor or model.
 */
export const OBSERVATION_DEMO = {
  label: "Synthetic data",
  source: "fictional room sensor · 5 s cadence",
  observedAtSeconds: 9 * 3600 + 14 * 60,
  present: [
    true,
    true,
    false,
    true,
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    true,
  ] as const,
  test: {
    estimate: 1.84,
    sampleSd: 0.42,
    stopRule: 1.6,
    z: 1.96,
  },
  review: {
    limits: true,
    receipts: true,
    reviewer: true,
  },
} as const;

export type ObservationDemo = typeof OBSERVATION_DEMO;

export function completeness(present: readonly boolean[]) {
  const expected = present.length;
  const received = present.filter(Boolean).length;
  const missing = expected - received;
  return {
    expected,
    received,
    missing,
    percent: expected === 0 ? 0 : Math.round((received / expected) * 100),
  };
}

export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hours, minutes, secs].map(value => String(value).padStart(2, "0")).join(":");
}

export function sourceClock(receivedAfterSeconds: number, availableAfterSeconds: number) {
  const received = Math.max(0, Math.round(receivedAfterSeconds));
  const available = Math.max(received, Math.round(availableAfterSeconds));
  const observed = OBSERVATION_DEMO.observedAtSeconds;
  return {
    observed: formatClock(observed),
    received: formatClock(observed + received),
    available: formatClock(observed + available),
    receiptLag: received,
    availabilityLag: available - received,
  };
}

export function uncertaintyBand(sampleCount: number) {
  const n = Math.min(240, Math.max(2, Math.round(sampleCount)));
  const { estimate, sampleSd, stopRule, z } = OBSERVATION_DEMO.test;
  const standardError = sampleSd / Math.sqrt(n);
  const margin = z * standardError;
  return {
    n,
    estimate,
    standardError,
    margin,
    low: estimate - margin,
    high: estimate + margin,
    stopRule,
    crossesStopRule: estimate - margin <= stopRule,
  };
}

export function reviewReadiness(state: { limits: boolean; receipts: boolean; reviewer: boolean }) {
  const missing = Object.entries(state)
    .filter(([, included]) => !included)
    .map(([key]) => key);
  return {
    complete: missing.length === 0,
    missing,
    present: Object.values(state).filter(Boolean).length,
    total: Object.keys(state).length,
  };
}
