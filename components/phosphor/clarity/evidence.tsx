import { EVIDENCE } from "@/content/phosphor/clarity";
import styles from "./clarity.module.css";

/**
 * Compact evidence ledger on the accepted paper island. The three columns
 * separate what is built, what was found and what is still unproven; they are
 * editorial columns, not card tiles or a dashboard.
 */
export function ClarityEvidence() {
  return (
    <section
      id="evidence"
      className={styles.evidence}
      aria-labelledby="evidence-title"
      data-phosphor-evidence
    >
      <div className={styles.evidenceWrap}>
        <header className={styles.evidenceHead}>
          <div>
            <div className={styles.paperKickerRow}>
              <p className={styles.paperKicker}>{EVIDENCE.kicker}</p>
              <span className={styles.paperRule} aria-hidden="true" />
            </div>
            <h2 id="evidence-title" className={styles.evidenceTitle}>
              {EVIDENCE.title}
            </h2>
          </div>
          <div className={styles.evidenceIntroWrap}>
            <p className={styles.evidenceIntro}>{EVIDENCE.intro}</p>
            <p className={styles.evidenceMethod}>{EVIDENCE.methodologyNote}</p>
          </div>
        </header>

        <div className={styles.evidenceGroups}>
          {EVIDENCE.groups.map(group => (
            <article key={group.key} className={styles.evidenceGroup} aria-labelledby={`evidence-group-${group.key}`}>
              <h3 id={`evidence-group-${group.key}`} className={styles.evidenceGroupLabel}>
                {group.label}
              </h3>
              <dl className={styles.evidenceList}>
                {group.entries.map(entry => (
                  <div key={entry.term} className={styles.evidenceEntry}>
                    <dt className={styles.evidenceTerm}>{entry.term}</dt>
                    <dd className={styles.evidenceText}>{entry.text}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>

        <footer className={styles.evidenceFoot}>
          <p>{EVIDENCE.foot}</p>
        </footer>
      </div>
    </section>
  );
}
