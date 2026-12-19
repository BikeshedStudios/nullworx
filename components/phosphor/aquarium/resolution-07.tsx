import Link from "next/link";
import { FISH_CREDIT, FISH_ORIGINAL } from "@/components/white-journey/featured-media";
import { RESOLUTION, type ResolutionEnding } from "@/content/phosphor/resolution";
import { AQUARIUM_MEDIA } from "@/content/phosphor/submergence";
import { STUDIO_CONTACT } from "@/lib/studio/content";
import styles from "./resolution-07.module.css";
import shared from "./aquarium-06.module.css";

/**
 * The final chapter. The same three glass planes and lower rail serve both
 * endings: only the shared backdrop's renderer pass changes. The visitor gets
 * one partnership close, never a selector or developer control.
 */
export function Resolution07({ ending }: { ending: ResolutionEnding }) {
  const email = STUDIO_CONTACT.email;
  const subject = encodeURIComponent("Nullworx pilot enquiry");

  return (
    <section
      id="resolution"
      className={styles.resolution}
      aria-labelledby="resolution-title"
      data-aquarium-scene
      data-resolution
      data-resolution-ending={ending}
    >
      <div className={styles.sticky}>
        <div className={styles.panes} aria-hidden="true">
          <div
            className={`${shared.glassSurface} ${styles.pane} ${styles.paneTop} ${styles.liquidPane}`}
            data-glass-surface
            data-liquid-glass="true"
            data-glass-panel="resolution-top"
          />
          <div
            className={`${shared.glassSurface} ${styles.pane} ${styles.paneLeft} ${styles.liquidPane}`}
            data-glass-surface
            data-liquid-glass="true"
            data-glass-panel="resolution-left"
          />
          <div
            className={`${shared.glassSurface} ${styles.pane} ${styles.paneRight} ${styles.liquidPane}`}
            data-glass-surface
            data-liquid-glass="true"
            data-glass-panel="resolution-right"
          />
        </div>

        <div id="resolution-cta" tabIndex={-1} className={styles.ctaRail} data-resolution-cta-rail>
          <div className={styles.ctaInner}>
            <div>
              <p className={styles.kicker}>
                <span className={styles.kickerMark} aria-hidden="true" />
                {RESOLUTION.kicker}
              </p>
              <h2 id="resolution-title" className={styles.title}>
                {RESOLUTION.title}
              </h2>
              <p className={styles.body}>{RESOLUTION.body}</p>

            </div>

            <div className={styles.actionColumn}>
              <a className={styles.primary} href={`mailto:${email}?subject=${subject}`}>
                Email us about a pilot <span aria-hidden="true">↗</span>
              </a>
              <span className={styles.address}>{email}</span>
            </div>
          </div>
          <div className={styles.colophon} data-resolution-colophon>
            <nav aria-label="More from Nullworx" className={styles.more}>
              <Link href="/about">About</Link>
              <Link href="/studio">Shopify studio</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/licenses">Licences</Link>
              <a href="#main">Back to top ↑</a>
            </nav>
            <p>
              Aquarium by{" "}
              <a href={AQUARIUM_MEDIA.sourceUrl} target="_blank" rel="noreferrer">
                {AQUARIUM_MEDIA.creator} / {AQUARIUM_MEDIA.platform}
              </a>
               ·{" "}
              <a href={AQUARIUM_MEDIA.licenseUrl} target="_blank" rel="noreferrer">
                {AQUARIUM_MEDIA.licenseLabel}
              </a>{" "}
              · Silent halftone loop from{" "}
              <a href={FISH_ORIGINAL} target="_blank" rel="noreferrer">
                {FISH_CREDIT}
              </a>
              . No endorsement implied.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
