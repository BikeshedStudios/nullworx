"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import {
  EVIDENCE_PATH_HEADER,
  EVIDENCE_PATH_STAGES,
  type EvidenceCodeLine,
  type EvidenceStage,
} from "@/content/phosphor/evidence-path";
import { observationLineNote } from "@/content/phosphor/observation-annotations";
import { ObservationDemo } from "./phosphor-08/observation-demo";
import shared from "./phosphor.module.css";
import styles from "./editorial-observation.module.css";

type Reading = {
  stageId: string;
  lineIndex: number;
};

const INITIAL_READING: Reading = {
  stageId: EVIDENCE_PATH_STAGES[0].id,
  lineIndex: 0,
};

/**
 * Decorative specimen field. It is generated deterministically so the server
 * and client render the same points; it carries no data claim.
 */
const FIELD_DOTS = Array.from({ length: 288 }, (_, index) => {
  const column = index % 36;
  const row = Math.floor(index / 36);
  const phase = column * 0.42 + row * 0.8;
  const seed = ((Math.imul(index + 1, 2654435761) >>> 0) / 4294967295);
  return {
    x: 6 + column * 9.7 + Math.sin(phase) * 1.5,
    y: 6 + row * 8.4 + Math.cos(phase * 0.35) * 2.4,
    radius: 0.65 + seed * 0.65,
  };
});

function displayLabel(stage: EvidenceStage) {
  return `${stage.codeLabel.charAt(0)}${stage.codeLabel.slice(1).toLowerCase()}`;
}

/**
 * A fragment jump can race the browser's smooth focus scroll when a keyboard
 * user activates a header link before the preceding Tab focus scroll settles.
 * Intercept the unmodified activation, perform the jump immediately, and move
 * focus to the stage heading so the reader lands on the content they chose.
 */
function activateStageLink(event: ReactMouseEvent<HTMLAnchorElement>, stageId: string) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  const target = document.getElementById(`evidence-${stageId}`);
  if (!target) return;
  event.preventDefault();
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.history.pushState(null, "", event.currentTarget.getAttribute("href") ?? `#evidence-${stageId}`);
  target.scrollIntoView({ block: "start" });
  root.style.scrollBehavior = previous;
  document.getElementById(`evidence-title-${stageId}`)?.focus({ preventScroll: true });
}

function PointField() {
  return (
    <svg
      className={styles.pointField}
      viewBox="0 0 360 70"
      aria-hidden="true"
      focusable="false"
    >
      {FIELD_DOTS.map((dot, index) => (
        <circle key={index} cx={dot.x} cy={dot.y} r={dot.radius} fill="currentColor" />
      ))}
    </svg>
  );
}

function CodeLine({
  line,
  index,
  active,
}: {
  line: EvidenceCodeLine;
  index: number;
  active: boolean;
}) {
  return (
    <li
      className={styles.codeLine}
      data-active={active}
      data-line-index={index}
      data-key-line={line.keyLine ? "true" : undefined}
    >
      <span className={styles.codeDot} aria-hidden="true" />
      <span className={styles.codeKey}>{line.key}</span>
      <span className={styles.codeValue}>{line.value}</span>
    </li>
  );
}

function InlineCode({
  stage,
  current,
  lineIndex,
}: {
  stage: EvidenceStage;
  current: boolean;
  lineIndex: number;
}) {
  return (
    <figure className={styles.inlineCode}>
      <figcaption className={styles.inlineHead}>
        <span>Illustrative data shape</span>
        <span>Not a working API</span>
      </figcaption>
      <ol className={styles.inlineList} aria-label={`Illustrative data shape for ${stage.title}`}>
        {stage.code.map((line, index) => (
          <li
            key={line.key}
            className={styles.inlineLine}
            data-active={current && lineIndex === index}
            data-inline-line
            data-line-index={index}
          >
            <div className={styles.inlineLineTop}>
              <span className={styles.codeDot} aria-hidden="true" />
              <span className={styles.codeKey}>{line.key}</span>
              <span className={styles.codeValue}>{line.value}</span>
            </div>
            <p className={styles.inlineNote}>{observationLineNote(stage.id, line.key)}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function EditorialObservation05() {
  const rowsHost = useRef<HTMLDivElement>(null);
  const [reading, setReading] = useState<Reading>(INITIAL_READING);
  const readingRef = useRef<Reading>(INITIAL_READING);
  const activeStage =
    EVIDENCE_PATH_STAGES.find(stage => stage.id === reading.stageId) ?? EVIDENCE_PATH_STAGES[0];

  useEffect(() => {
    const host = rowsHost.current;
    if (!host) return;
    const rows = Array.from(host.querySelectorAll<HTMLElement>("[data-editorial-row]"));
    if (!rows.length) return;

    let frame = 0;
    let active = true;

    const update = () => {
      if (!active) return;
      frame = 0;
      const readingLine = window.innerHeight * 0.5;
      let activeRow: HTMLElement | null = null;
      let nearestRow: HTMLElement | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;

      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        if (rect.top <= readingLine && rect.bottom > readingLine) {
          activeRow = row;
          break;
        }
        const distance = Math.abs(rect.top + rect.height / 2 - readingLine);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestRow = row;
        }
      }

      const row = activeRow ?? nearestRow;
      if (!row) return;

      const rect = row.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (readingLine - rect.top) / Math.max(1, rect.height)));
      const maxLine = Math.max(0, Number(row.dataset.lineCount ?? "1") - 1);
      const next: Reading = {
        stageId: row.dataset.stage ?? INITIAL_READING.stageId,
        lineIndex: Math.min(maxLine, Math.floor(progress * (maxLine + 1))),
      };

      if (
        next.stageId !== readingRef.current.stageId ||
        next.lineIndex !== readingRef.current.lineIndex
      ) {
        readingRef.current = next;
        setReading(next);
      }
    };

    const schedule = () => {
      if (!active || frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.addEventListener("load", schedule, { once: true });
    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", schedule);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    observer?.observe(host);
    rows.forEach(row => observer?.observe(row));
    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      active = false;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.removeEventListener("load", schedule);
      viewport?.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, []);

  // The initial font layout and history restoration can displace an anchor.
  // Stop realigning immediately if the reader starts navigating independently.
  useEffect(() => {
    let dispose = () => {};
    function alignFragment() {
      dispose();
      const hash = window.location.hash;
      if (!/^#(?:purpose(?:-title)?|systems|evidence-[a-z-]+|pilot|main)$/.test(hash)) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      const cancel = new AbortController();
      const stop = () => cancel.abort();
      dispose = stop;
      for (const event of ["wheel", "touchstart", "keydown", "pointerdown"]) {
        window.addEventListener(event, stop, { passive: true, signal: cancel.signal });
      }
      void document.fonts.ready.then(() => {
        requestAnimationFrame(() => {
          if (!cancel.signal.aborted && window.location.hash === hash) {
            target.scrollIntoView({ behavior: "instant", block: "start" });
          }
          stop();
        });
      });
    }
    alignFragment();
    window.addEventListener("popstate", alignFragment);
    return () => {
      dispose();
      window.removeEventListener("popstate", alignFragment);
    };
  }, []);

  const activeLine = activeStage.code[reading.lineIndex] ?? activeStage.code[0];
  const activeNote = activeLine ? observationLineNote(activeStage.id, activeLine.key) : "";

  return (
    <section
      id="evidence-path"
      className={styles.section}
      aria-labelledby="evidence-path-title"
      data-phosphor-editorial="05"
      data-active-stage={reading.stageId}
      data-active-line={reading.lineIndex}
      data-active-line-key={activeLine?.key}
    >
      <div className={shared.wrap}>
        <header className={styles.masthead}>
          <div className={styles.headLeft}>
            <div className={shared.sectionHead}>
              <p className={shared.kicker}>{EVIDENCE_PATH_HEADER.kicker}</p>
              <span className={shared.rule} aria-hidden="true" />
            </div>
            <h2 id="evidence-path-title" className={styles.title}>
              <span className={styles.titleLine}>From signal</span>
              <span className={styles.titleLine}><em>to evidence.</em></span>
            </h2>
            <PointField />
          </div>

          <div className={styles.headRight}>
            <p className={styles.lede}>{EVIDENCE_PATH_HEADER.lede}</p>

            <div className={styles.indexBlock}>
              <p className={styles.indexLabel}>Try each step</p>
              <nav aria-label="Observation sequence">
                <ol className={styles.indexList}>
                  {EVIDENCE_PATH_STAGES.map(stage => {
                    const current = stage.id === reading.stageId;
                    return (
                      <li key={stage.id}>
                        <a
                          className={styles.indexLink}
                          href={`#evidence-${stage.id}`}
                          data-active={current}
                          data-stage-link={stage.id}
                          aria-current={current ? "location" : undefined}
                          onClick={event => activateStageLink(event, stage.id)}
                        >
                          <span className={styles.indexNumber}>{stage.number}</span>
                          <span>{displayLabel(stage)}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>

            <p className={styles.boundary}>
              <span className={styles.boundaryLabel}>Example</span>
              <span>{EVIDENCE_PATH_HEADER.codeNote}</span>
            </p>
          </div>
        </header>

        <div className={styles.sequence}>
          <aside className={styles.rail} aria-hidden="true">
            <div className={styles.railInner}>
              <div className={styles.railTop}>
                <span>Reading rail</span>
                <span>
                  {activeStage.number} / {String(EVIDENCE_PATH_STAGES.length).padStart(2, "0")}
                </span>
              </div>

              <div className={styles.railStage}>
                <p className={styles.railKicker}>{activeStage.kicker}</p>
                <p className={styles.railName}>
                  <span className={styles.railNumber}>{activeStage.number}</span>
                  {displayLabel(activeStage)}
                </p>
              </div>

              <div className={styles.railCode}>
                <div className={styles.codeHead}>
                  <span>Illustrative data shape</span>
                  <span>Not a working API</span>
                </div>
                <ol
                  className={styles.codeList}
                  aria-label={`Illustrative data shape for ${activeStage.title}`}
                >
                  {activeStage.code.map((line, index) => (
                    <CodeLine
                      key={line.key}
                      line={line}
                      index={index}
                      active={reading.lineIndex === index}
                    />
                  ))}
                </ol>
              </div>

              <div className={styles.annotation}>
                <p className={styles.annotationLabel}>Annotation</p>
                <p
                  key={`${activeStage.id}-${reading.lineIndex}`}
                  className={styles.annotationText}
                  data-annotation-key={activeLine?.key}
                >
                  {activeNote}
                </p>
              </div>
            </div>
          </aside>

          <div className={styles.rows} ref={rowsHost}>
            {EVIDENCE_PATH_STAGES.map(stage => {
              const current = stage.id === reading.stageId;
              return (
                <article
                  key={stage.id}
                  id={`evidence-${stage.id}`}
                  className={styles.row}
                  data-editorial-row
                  data-stage={stage.id}
                  data-line-count={stage.code.length}
                  data-active={current}
                  aria-labelledby={`evidence-title-${stage.id}`}
                >
                  <p className={styles.rowKicker}>
                    <span className={styles.rowNumber}>{stage.number}</span>
                    <span>{stage.kicker}</span>
                  </p>
                  <h3
                    id={`evidence-title-${stage.id}`}
                    className={styles.rowTitle}
                    tabIndex={-1}
                  >
                    {stage.title}
                  </h3>
                  <p className={styles.rowBody}>{stage.body}</p>
                  <ObservationDemo stageId={stage.id} />
                  <InlineCode stage={stage} current={current} lineIndex={reading.lineIndex} />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
