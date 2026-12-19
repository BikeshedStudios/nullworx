"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import roomRender from "@/assets/phosphor/clarity/roomops-public-schematic.webp";
import { SCENARIO, type ScenarioStep } from "@/content/phosphor/clarity";
import { ObservationDemo } from "../phosphor-08/observation-demo";
import shared from "../aquarium/aquarium-06.module.css";
import styles from "./clarity.module.css";

const STEPS = SCENARIO.steps;
const DEMO_STAGES: Record<ScenarioStep["id"], "qualify" | "test" | "review" | null> = {
  healthy: null,
  qualify: "qualify",
  test: "test",
  review: "review",
};

function stepIndexFromPanelId(panelId: string) {
  return STEPS.findIndex(step => step.panelId === panelId);
}

function stepIndexFromHash(hash: string) {
  let value = hash.replace(/^#/, "");
  try {
    value = decodeURIComponent(value);
  } catch {
    return -1;
  }
  return stepIndexFromPanelId(value);
}

function tabId(step: ScenarioStep) {
  return `scenario-tab-${step.id}`;
}

function headingId(step: ScenarioStep) {
  return `${step.panelId}-title`;
}

/**
 * One bounded operational scenario, four states, three layers. The accepted
 * CONNECT/PROOF/RoomOps controls are mounted from observation-demo.tsx. The
 * tabs follow the ARIA pattern with roving tabindex; changing step is a
 * content-navigation action, not a route change. Step changes replace the
 * current history entry with a step hash, so the URL always matches the visible
 * step; Back leaves the step sequence, and an empty or non-step hash resets to
 * the Healthy opening state (a reload of that URL then matches the page).
 */
export function ClarityScenario() {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const tablistRef = useRef<HTMLDivElement>(null);
  const headingRefs = useRef<Array<HTMLHeadingElement | null>>([]);
  const scrollPending = useRef(false);
  const focusPending = useRef(false);
  const activeStep = STEPS[active];

  function scrollToWorkbench() {
    tablistRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function choose(
    index: number,
    options: { focusHeading?: boolean; scroll?: boolean; updateHash?: boolean } = {},
  ) {
    const next = Math.min(STEPS.length - 1, Math.max(0, index));
    if (options.updateHash !== false) {
      const nextHash = `#${STEPS[next].panelId}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, "", nextHash);
      }
    }
    if (next === activeRef.current) {
      if (options.scroll) scrollToWorkbench();
      if (options.focusHeading) headingRefs.current[next]?.focus({ preventScroll: true });
      return;
    }
    activeRef.current = next;
    scrollPending.current = Boolean(options.scroll);
    focusPending.current = Boolean(options.focusHeading);
    setActive(next);
  }

  useEffect(() => {
    function applyHash() {
      const index = stepIndexFromHash(window.location.hash);

      // A hash that is empty or names a section (not a step) must not leave a
      // stale step visible: after Back, a reload of that URL would show Healthy.
      if (index < 0) {
        scrollPending.current = false;
        focusPending.current = false;
        if (activeRef.current !== 0) {
          activeRef.current = 0;
          setActive(0);
        }
        return;
      }

      if (index === activeRef.current) {
        scrollToWorkbench();
        return;
      }
      activeRef.current = index;
      scrollPending.current = true;
      focusPending.current = false;
      setActive(index);
    }

    applyHash();
    window.addEventListener("hashchange", applyHash);
    window.addEventListener("popstate", applyHash);
    return () => {
      window.removeEventListener("hashchange", applyHash);
      window.removeEventListener("popstate", applyHash);
    };
    // Runs once on mount; later hash changes are handled by the listeners.
  }, []);

  useEffect(() => {
    activeRef.current = active;
    if (scrollPending.current) {
      scrollPending.current = false;
      scrollToWorkbench();
    }
    // Keep the selected tab visible when the row scrolls horizontally on a
    // narrow phone (the tablist stays a single row). Scroll only the tablist,
    // never the page, so arriving at the section is not disturbed.
    const list = tablistRef.current;
    const tab = tabsRef.current[active];
    if (list && tab) {
      const listRect = list.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const target = list.scrollLeft + (tabRect.left - listRect.left) - (listRect.width - tabRect.width) / 2;
      list.scrollTo({ left: Math.max(0, target), behavior: "instant" });
    }
    if (focusPending.current) {
      focusPending.current = false;
      headingRefs.current[active]?.focus({ preventScroll: true });
    }
  }, [active]);

  function moveFromTab(event: KeyboardEvent<HTMLDivElement>) {
    let next = active;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (active + 1) % STEPS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (active - 1 + STEPS.length) % STEPS.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = STEPS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    choose(next);
    const tab = tabsRef.current[next];
    if (tab) requestAnimationFrame(() => tab.focus());
  }

  function followStepLink(event: MouseEvent<HTMLAnchorElement>, href: string) {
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
    const index = stepIndexFromHash(href);
    if (index < 0) return; // e.g. #pilot-title: a normal in-page link.
    event.preventDefault();
    choose(index, { focusHeading: true, scroll: true, updateHash: true });
  }

  return (
    <section
      id="systems"
      className={`${shared.systems} ${styles.scenario}`}
      aria-labelledby="systems-title"
      data-phosphor-clarity-scenario
      data-aquarium-scene
      data-active-step={activeStep.id}
    >
      {/* Legacy deep links from the accepted homepage's METHOD chapter. */}
      <span id="evidence-path" className={styles.anchorAlias} aria-hidden="true" />
      <span id="evidence-path-title" className={styles.anchorAlias} aria-hidden="true" />
      <div className={shared.wrap}>
        <div
          className={`${shared.glassSurface} ${styles.scenarioDeck}`}
          data-glass-surface
          data-glass-panel="scenario"
        >
          <header className={styles.scenarioHead}>
            <div className={shared.sectionHead}>
              <p className={shared.kicker}>{SCENARIO.kicker}</p>
              <span className={shared.rule} aria-hidden="true" />
            </div>
            <div className={styles.scenarioTitleRow}>
              <h2 id="systems-title" className={styles.scenarioTitle}>
                {SCENARIO.title}
              </h2>
              <div className={styles.scenarioIntro}>
                <p className={styles.scenarioLede}>{SCENARIO.lede}</p>
                <p className={styles.scenarioBoundary}>{SCENARIO.boundary}</p>
              </div>
            </div>
          </header>

          <noscript>
            <div className={styles.noscriptNote}>
              <p>The scenario’s live controls need JavaScript. The four written steps are:</p>
              <ol>
                {STEPS.map(step => (
                  <li key={step.id}>
                    <strong>{step.title}</strong> {step.body}
                  </li>
                ))}
              </ol>
            </div>
          </noscript>

          <div className={styles.workbench}>
            <figure className={styles.roomView} data-scenario-visual={activeStep.id}>
              <div className={styles.roomTop}>
                <p className={styles.roomKicker}>ROOMOPS / ILLUSTRATIVE VIEW</p>
                <span className={styles.roomSynthetic}>Synthetic</span>
              </div>
              <div className={styles.roomImageFrame}>
                <Image
                  src={roomRender}
                  alt="Schematic illustration of four meeting rooms — Atlas, Birch, Cedar and Delta — used as an illustrative RoomOps room model."
                  sizes="(max-width: 960px) 100vw, 44vw"
                  className={styles.roomImage}
                  priority={false}
                />
                <span className={styles.roomBadge}>Atlas · 09:14</span>
              </div>
              <dl className={styles.roomRows} aria-label="Current scenario state">
                {activeStep.visualRows.map(row => (
                  <div key={row.label} className={styles.roomRow}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
              {activeStep.timingLine ? (
                <p className={styles.timingLine}>{activeStep.timingLine}</p>
              ) : null}
              <figcaption className={styles.roomCaption}>{SCENARIO.roomCredit}</figcaption>
            </figure>

            <div className={styles.stepColumn}>
              <div
                ref={tablistRef}
                className={styles.tabs}
                role="tablist"
                aria-label="Scenario steps"
                onKeyDown={moveFromTab}
              >
                {STEPS.map((step, index) => {
                  const selected = index === active;
                  return (
                    <button
                      key={step.id}
                      ref={node => {
                        tabsRef.current[index] = node;
                      }}
                      type="button"
                      role="tab"
                      id={tabId(step)}
                      aria-controls={step.panelId}
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      className={styles.tab}
                      onClick={() => choose(index)}
                    >
                      <span className={styles.tabNumber} aria-hidden="true">
                        0{index + 1}
                      </span>
                      <span className={styles.tabText}>{step.tabLabel}</span>
                      <span className={styles.tabMeta}>{step.tabMeta}</span>
                    </button>
                  );
                })}
              </div>

              {STEPS.map((step, index) => {
                const demoStage = DEMO_STAGES[step.id];
                const selected = index === active;
                return (
                  <div
                    key={step.id}
                    id={step.panelId}
                    role="tabpanel"
                    aria-labelledby={tabId(step)}
                    hidden={!selected}
                    className={styles.panel}
                    data-scenario-panel={step.id}
                  >
                    <div className={styles.panelBody}>
                      <p className={styles.panelLayer}>{step.layer}</p>
                      <p className={styles.panelMaturity}>{step.maturity}</p>
                      <h3
                        id={headingId(step)}
                        tabIndex={-1}
                        className={styles.panelTitle}
                        ref={node => {
                          headingRefs.current[index] = node;
                        }}
                      >
                        {step.title}
                      </h3>
                      <p className={styles.panelText}>{step.body}</p>

                      {step.outcomeRows ? (
                        <div className={styles.outcomeWrap}>
                          <p className={styles.outcomeLabel}>Synthetic intervention history</p>
                          <ul className={styles.outcomeList}>
                            {step.outcomeRows.map(row => (
                              <li key={row.n} className={styles.outcomeRow}>
                                <span className={styles.outcomeN}>n = {row.n}</span>
                                <span className={styles.outcomeBand}>{row.band} min</span>
                                <span className={styles.outcomeVerdict}>{row.verdict}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {demoStage ? <ObservationDemo stageId={demoStage} /> : null}

                      <p className={styles.panelNote}>{step.note}</p>

                      <div className={styles.panelActions}>
                        <button
                          type="button"
                          className={styles.stepButton}
                          onClick={() => choose(index - 1, { focusHeading: true, scroll: true })}
                          disabled={index === 0}
                        >
                          <span aria-hidden="true">←</span> Previous
                        </button>
                        {step.nextLink ? (
                          <a
                            className={styles.nextLink}
                            href={step.nextLink.href}
                            onClick={event => followStepLink(event, step.nextLink!.href)}
                          >
                            {step.nextLink.label} <span aria-hidden="true">↓</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <details className={styles.technical} id="evidence-observe">
            <summary className={styles.technicalSummary}>{SCENARIO.technicalSummary}</summary>
            <div className={styles.technicalBody}>
              <p className={styles.technicalIntro}>{SCENARIO.technicalIntro}</p>
              <dl className={styles.technicalList}>
                {SCENARIO.technicalRows.map(row => (
                  <div key={row.layer} className={styles.technicalRow}>
                    <dt>{row.layer}</dt>
                    <dd>
                      <span>{row.rule}</span>
                      <span className={styles.technicalLimit}>{row.limit}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className={styles.technicalObserve}>
                <p className={styles.technicalObserveText}>{SCENARIO.technicalObserve}</p>
                <ObservationDemo stageId="observe" />
              </div>
              <p className={styles.technicalReceipts}>{SCENARIO.technicalReceipts}</p>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
