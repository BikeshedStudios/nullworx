import { PURPOSE } from "@/content/phosphor/story";
import styles from "./aquarium-06.module.css";

/**
 * The approved PHOSPHOR 05 purpose copy is carried forward as the first glass
 * surface. The surrounding deep scrim is the Submergence veil; it opens into
 * the same aquarium plate used by the sections below.
 */
export function PurposeChapter06() {
  return (
    <section
      id="purpose"
      className={styles.purpose}
      aria-labelledby="purpose-title"
      data-phosphor-purpose
      data-aquarium-scene
    >
      <div className={styles.purposeSticky}>
        <div className={styles.purposeVeil} aria-hidden="true" />
        <div className={styles.purposeFrame}>
          <div
            className={`${styles.glassSurface} ${styles.purposeGlass}`}
            data-glass-surface
            data-glass-panel="purpose"
          >
            <div className={styles.sectionHead}>
              <p className={styles.kicker}>{PURPOSE.kicker}</p>
              <span className={styles.rule} aria-hidden="true" />
            </div>

            <h2 id="purpose-title" className={styles.statement} tabIndex={-1}>
              {PURPOSE.lines.map(line => (
                <span key={line} className={styles.statementLine}>{line}</span>
              ))}
            </h2>

            <div className={styles.purposeAfter}>
              <span className={styles.tick} aria-hidden="true" />
              <p className={styles.purposeSupport}>{PURPOSE.support}</p>
              <p className={styles.purposeBoundary}>{PURPOSE.boundary}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
