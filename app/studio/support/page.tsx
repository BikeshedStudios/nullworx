import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/discovery/metadata";
import styles from "../info.module.css";

export const metadata: Metadata = createPageMetadata({
  title: "Theme support — SIGNAL, PRESS and STAPLE",
  description:
    "Support for the SIGNAL, PRESS and STAPLE Shopify themes: what is included for twelve months, what to send, response target and the limits of the support scope.",
  path: "/studio/support",
});

export default function SupportPage() {
  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>COLLECTION 01 / SUPPORT</p>
        <h1 className={styles.title}>
          Tell us what <em>happened.</em>
        </h1>
        <p className={styles.lede}>
          Support covers installation and reproducible defects in the unmodified theme for twelve
          months from purchase. Send the store URL, the theme and version, the steps to reproduce
          and what you expected. A screenshot helps if the problem is visual.
        </p>

        <a className={styles.mail} href="mailto:support@nullworx.space?subject=Collection%2001%20theme%20support">
          support@nullworx.space ↗
        </a>

        <section className={styles.section}>
          <h2 className={styles.h2}>Included for twelve months</h2>
          <ul className={styles.list}>
            <li>Installation of the purchased ZIP on the licensed production store and its development themes.</li>
            <li>Help with documented theme settings, sections and the theme&apos;s metafields.</li>
            <li>Correction of a reproducible defect in the unmodified theme.</li>
            <li>Updates released for the purchased major version during the twelve months.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Not included</h2>
          <ul className={styles.list}>
            <li>Shopify account setup, product data entry, copywriting or photography.</li>
            <li>Custom sections, custom metafields, app integrations or third-party scripts.</li>
            <li>Theme migration, redesign, performance tuning or checkout customisation.</li>
            <li>Shopify Plus scripts, Hydrogen or headless builds.</li>
            <li>Support for modified theme code, or a second production store.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>What to send</h2>
          <ul className={styles.list}>
            <li>Your public store URL, for example https://your-store.myshopify.com.</li>
            <li>The theme name and version from the download folder.</li>
            <li>What you did, what you expected and what happened.</li>
            <li>Browser and device if the problem is visual.</li>
            <li>A screenshot with customer, billing and account details cropped out.</li>
          </ul>
          <p className={styles.note}>
            Never send a Shopify password, API token, staff account, customer data or payment
            details. We will never ask for them. One business-day acknowledgement, best-effort
            resolution; this is a support target, not a contractual SLA.
          </p>
        </section>

        <footer className={styles.foot}>
          <span>Bikeshed Studios · Collection 01</span>
          <span><a href="/studio">Themes and licence</a> · <a href="/studio/docs">Documentation</a></span>
        </footer>
      </div>
    </main>
  );
}
