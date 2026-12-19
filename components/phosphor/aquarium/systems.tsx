import { SYSTEM_ROWS } from "@/content/phosphor/story";
import styles from "./aquarium-06.module.css";

export function Systems() {
  return (
    <section id="systems" className={styles.systems} aria-labelledby="systems-title" data-aquarium-scene>
      <div className={styles.wrap}>
        <div className={`${styles.glassSurface} ${styles.systemsDeck}`} data-glass-surface data-glass-panel="systems">
          <div className={styles.sectionHead}>
            <h2 id="systems-title" className={styles.kicker}>02 / Selected systems</h2>
            <span className={styles.rule} aria-hidden="true" />
          </div>
          {SYSTEM_ROWS.map((row, i) => (
            <article key={row.key} className={styles.caseRow} aria-labelledby={`system-${row.key}`}>
              <div>
                <p className={styles.systemMeta}>0{i + 1} / {row.role}</p>
                <h3 className={styles.systemName} id={`system-${row.key}`}>{row.name}</h3>
                <p className={styles.systemSummary}>{row.summary}</p>
                <p className={styles.systemStatus}>{row.status}</p>
              </div>
              <div className={styles.example}>
                <p>{row.heading} · Synthetic</p>
                <strong>{row.reading}</strong>
                {i === 0 && <div className={styles.samples} aria-hidden="true">
                  {Array.from({ length: 12 }, (_, slot) => <span key={slot} data-gap={slot === 2 || slot === 7} />)}
                </div>}
                {i === 1 && <div className={styles.interval} aria-hidden="true" />}
                <p>{row.detail}</p>
                <a href={`#evidence-${row.stage}`}>{row.action} <span aria-hidden="true">↓</span></a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
