import { PILOT } from "@/content/phosphor/clarity";
import { pilotDirectHref } from "@/lib/phosphor/clarity";
import { STUDIO_CONTACT } from "@/lib/studio/content";
import { PilotInquiry } from "./pilot-inquiry";
import styles from "./clarity.module.css";

/**
 * Funded-pilot mechanics and the working inquiry path. The section is opaque
 * ink, not a fourth glass panel: no extra refraction pass, and the form stays
 * high-contrast. It sits between the paper evidence and the liquid-glass close.
 */
export function ClarityPilot() {
  const directHref = pilotDirectHref(STUDIO_CONTACT.email);

  return (
    <section
      id="pilot"
      className={styles.pilot}
      aria-labelledby="pilot-title"
      data-phosphor-pilot
    >
      <div className={styles.pilotWrap}>
        <header className={styles.pilotHead}>
          <div>
            <div className={styles.pilotKickerRow}>
              <p className={styles.pilotKicker}>{PILOT.kicker}</p>
              <span className={styles.pilotRule} aria-hidden="true" />
            </div>
            <h2 id="pilot-title" className={styles.pilotTitle}>
              {PILOT.title}
            </h2>
          </div>
          <div className={styles.pilotHeadAside}>
            <p className={styles.pilotLede}>{PILOT.lede}</p>
            <div className={styles.pilotActions}>
              <a className={styles.pilotPrimary} href={directHref}>
                {PILOT.directLabel} <span aria-hidden="true">↗</span>
              </a>
              <span className={styles.pilotEmail}>{PILOT.emailNote}</span>
            </div>
          </div>
        </header>

        <div className={styles.pilotBody}>
          <div className={styles.mechanicsColumn}>
            <ol className={styles.mechanics}>
              {PILOT.mechanics.map(item => (
                <li key={item.index} className={styles.mechanic}>
                  <p className={styles.mechanicIndex}>{item.index}</p>
                  <h3 className={styles.mechanicTitle}>{item.title}</h3>
                  <p className={styles.mechanicBody}>{item.body}</p>
                </li>
              ))}
            </ol>
            <div className={styles.pilotBoundary}>
              <p>{PILOT.whatItBuys}</p>
              <p className={styles.pilotTerms}>{PILOT.termsNote}</p>
            </div>
          </div>

          <PilotInquiry />
        </div>

        <footer className={styles.pilotFoot}>
          <p className={styles.pilotAccountability}>{PILOT.accountability}</p>
        </footer>
      </div>
    </section>
  );
}
