import { PROBLEM } from "@/content/phosphor/clarity";
import shared from "../aquarium/aquarium-06.module.css";
import styles from "./clarity.module.css";

/**
 * The first chapter replaces the abstract purpose statement with a direct
 * problem-first headline and a commercial proposition. The accepted aquarium,
 * glass surface and typographic identity remain.
 */
export function ClarityProblem() {
  return (
    <section
      id="purpose"
      className={shared.purpose}
      aria-labelledby="purpose-title"
      data-phosphor-purpose
      data-aquarium-scene
    >
      <div className={shared.purposeSticky}>
        <div className={shared.purposeVeil} aria-hidden="true" />
        <div className={shared.purposeFrame}>
          <div
            className={`${shared.glassSurface} ${shared.purposeGlass} ${styles.problemGlass}`}
            data-glass-surface
            data-glass-panel="problem"
          >
            <div className={shared.sectionHead}>
              <p className={shared.kicker}>{PROBLEM.kicker}</p>
              <span className={shared.rule} aria-hidden="true" />
            </div>

            <h2
              id="purpose-title"
              className={`${shared.statement} ${styles.problemStatement}`}
              tabIndex={-1}
            >
              {PROBLEM.lines.map(line => (
                <span key={line} className={shared.statementLine}>
                  {line}
                </span>
              ))}
            </h2>

            <div className={shared.purposeAfter}>
              <span className={shared.tick} aria-hidden="true" />
              <p className={shared.purposeSupport}>{PROBLEM.support}</p>
              <p className={shared.purposeBoundary}>{PROBLEM.boundary}</p>
              <div className={styles.problemActions}>
                <a className={styles.problemPrimary} href={PROBLEM.primary.href}>
                  {PROBLEM.primary.label} <span aria-hidden="true">↓</span>
                </a>
                <a className={styles.problemSecondary} href={PROBLEM.secondary.href}>
                  <span className={styles.problemSecondaryText}>{PROBLEM.secondary.label}</span>{" "}
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
