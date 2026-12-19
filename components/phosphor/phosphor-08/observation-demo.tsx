"use client";

import { useEffect, useId, useState } from "react";
import {
  OBSERVATION_DEMO,
  completeness,
  reviewReadiness,
  sourceClock,
  uncertaintyBand,
} from "@/lib/phosphor/observation-demo";
import styles from "./observation-demo.module.css";

function SourceClockDemo() {
  const id = useId();
  const [received, setReceived] = useState(2);
  const [available, setAvailable] = useState(5);
  const clock = sourceClock(received, available);

  return (
    <div className={styles.demoBody}>
      <div className={styles.clockGrid} role="group" aria-label="Illustrative source clock">
        <div>
          <span>Observed</span>
          <strong>{clock.observed}</strong>
        </div>
        <div>
          <span>Received</span>
          <strong>{clock.received}</strong>
        </div>
        <div>
          <span>Available</span>
          <strong>{clock.available}</strong>
        </div>
      </div>

      <div className={styles.controls}>
        <label htmlFor={`${id}-received`}>
          <span>Receipt lag</span>
          <output>{received} s</output>
        </label>
        <input
          id={`${id}-received`}
          type="range"
          min="0"
          max="12"
          step="1"
          value={received}
          onChange={event => {
            const next = Number(event.currentTarget.value);
            setReceived(next);
            setAvailable(current => Math.max(current, next));
          }}
        />
        <label htmlFor={`${id}-available`}>
          <span>Availability lag</span>
          <output>{available} s</output>
        </label>
        <input
          id={`${id}-available`}
          type="range"
          min="0"
          max="30"
          step="1"
          value={available}
          onChange={event => {
            const next = Number(event.currentTarget.value);
            setAvailable(next);
            setReceived(current => Math.min(current, next));
          }}
        />
      </div>

      <p className={styles.readout} aria-live="polite" data-demo-readout>
        Receipt − observation = <strong>{clock.receiptLag} s</strong>. Available − receipt ={" "}
        <strong>{clock.availabilityLag} s</strong>.
      </p>
    </div>
  );
}

function MissingnessDemo() {
  const [present, setPresent] = useState<boolean[]>([...OBSERVATION_DEMO.present]);
  const stat = completeness(present);

  return (
    <div className={styles.demoBody}>
      <fieldset className={styles.slots}>
        <legend>Recorded slots / 12</legend>
        <div className={styles.slotGrid}>
          {present.map((value, index) => (
            <label key={index} className={styles.slot} data-present={value}>
              <input
                type="checkbox"
                checked={value}
                onChange={event => {
                  const next = [...present];
                  next[index] = event.currentTarget.checked;
                  setPresent(next);
                }}
              />
              <span aria-hidden="true" />
              <span className={styles.srOnly}>Reading {index + 1}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className={styles.readout} aria-live="polite" data-demo-readout>
        {stat.received} of {stat.expected} expected readings present,{" "}
        <strong>{stat.missing} missing</strong>. Completeness is <strong>{stat.percent}%</strong>.

      </p>
    </div>
  );
}

function UncertaintyDemo() {
  const id = useId();
  const [samples, setSamples] = useState(24);
  const band = uncertaintyBand(samples);
  const scale = 3;
  const position = (value: number) => `${Math.max(0, Math.min(100, (value / scale) * 100))}%`;

  return (
    <div className={styles.demoBody}>
      <div className={styles.bandPlot} role="img" aria-label={`Illustrative 95 percent band from ${band.low.toFixed(2)} to ${band.high.toFixed(2)}`}>
        <div className={styles.bandTrack}>
          <span
            className={styles.bandFill}
            style={{ left: position(band.low), width: `calc(${position(band.high)} - ${position(band.low)})` }}
          />
          <span className={styles.stopRule} style={{ left: position(band.stopRule) }} aria-hidden="true" />
          <span className={styles.estimatePoint} style={{ left: position(band.estimate) }} aria-hidden="true" />
        </div>
        <div className={styles.bandLabels} aria-hidden="true">
          <span>0</span>
          <span>1</span>
          <span>2</span>
          <span>3</span>
        </div>
      </div>

      <div className={styles.controls}>
        <label htmlFor={`${id}-samples`}>
          <span>Observations / n</span>
          <output>{band.n}</output>
        </label>
        <input
          id={`${id}-samples`}
          type="range"
          min="8"
          max="64"
          step="1"
          value={samples}
          onChange={event => setSamples(Number(event.currentTarget.value))}
        />
      </div>

      <p className={styles.readout} aria-live="polite" data-demo-readout>
        Illustrative estimate <strong>{band.estimate.toFixed(2)}</strong>, 95% band{" "}
        <strong>{band.low.toFixed(2)}–{band.high.toFixed(2)}</strong>. The stop rule is{" "}
        <strong>{band.stopRule.toFixed(2)}</strong>. The band {band.crossesStopRule ? "includes" : "stays above"} it. Normal approximation with a fixed standard deviation of 0.42 minutes.
      </p>
    </div>
  );
}

function ReviewDemo() {
  const [state, setState] = useState({ ...OBSERVATION_DEMO.review });
  const readiness = reviewReadiness(state);

  const toggle = (key: keyof typeof state) => (checked: boolean) => {
    setState(current => ({ ...current, [key]: checked }));
  };

  const rows: Array<{ key: keyof typeof state; label: string }> = [
    { key: "limits", label: "Limits attached" },
    { key: "receipts", label: "Receipts attached" },
    { key: "reviewer", label: "Named reviewer" },
  ];

  return (
    <div className={styles.demoBody}>
      <fieldset className={styles.reviewSet}>
        <legend>Handoff record</legend>
        {rows.map(row => (
          <label key={row.key} className={styles.checkRow}>
            <input
              type="checkbox"
              checked={state[row.key]}
              onChange={event => toggle(row.key)(event.currentTarget.checked)}
            />
            <span>{row.label}</span>
          </label>
        ))}
      </fieldset>

      <p className={styles.readout} aria-live="polite" data-demo-readout data-complete={readiness.complete}>
        {readiness.present} of {readiness.total} record elements present.{" "}
        <strong>{readiness.complete ? "Handoff complete." : `Missing: ${readiness.missing.join(", ")}.`}</strong>
      </p>
    </div>
  );
}

export function ObservationDemo({ stageId }: { stageId: string }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEnabled(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <section className={styles.demo} aria-label={`Working demonstration for ${stageId}`} data-observation-demo={stageId}>
      <header className={styles.demoHead}>
        <p>{enabled ? "Try it" : "Example"}</p>
        <p>{OBSERVATION_DEMO.label}</p>
      </header>
      <fieldset className={styles.inputs} disabled={!enabled}>
      {stageId === "observe" && <SourceClockDemo />}
      {stageId === "qualify" && <MissingnessDemo />}
      {stageId === "test" && <UncertaintyDemo />}
      {stageId === "review" && <ReviewDemo />}
      </fieldset>
    </section>
  );
}
