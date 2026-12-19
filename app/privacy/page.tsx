import Link from "next/link";
import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/discovery/metadata";
import styles from "@/app/white-home.module.css";
import { getBrevoConfig } from "@/lib/distribution/config";
export const metadata: Metadata = createPageMetadata({
  title: "Privacy and local media — Nullworx",
  description:
    "Nullworx handles local media in your browser. Optional newsletter signups are handled by Brevo when enabled; support and product checkouts are external.",
  path: "/privacy",
  noIndex: true,
});
export default function Privacy(){const dropsConfig = getBrevoConfig();return <main id="main" tabIndex={-1} className={styles.page}><div className={`${styles.wrap} ${styles.hero}`}><p className="eyebrow">NULLWORX STUDIO / PRIVACY</p><h1 className={styles.title}>Your files.<br/><em>Your browser.</em></h1><section className={styles.install}><p>Interactive storefront demonstrations load from signal.nullworx.space, press.nullworx.space and staple.nullworx.space. They use simulated checkout and may keep demonstration cart state in the browser. Do not enter real payment or personal details in a demo.</p><p>Local video selectors create a temporary browser URL. The file is decoded in your browser and is never uploaded to this application. Closing or replacing the preview releases that URL.</p><p>Digital Wake stores settings and saved presets in this browser’s local storage. Exported presets contain settings, not your video. Clear site data to remove saved settings.</p><p>This application has no accounts, built-in checkout or marketing analytics endpoint. Contributions are handled on Buy Me a Coffee; any published product checkout is handled on Gumroad. Those sites have their own privacy policies. Hosting infrastructure may record request logs.</p>{dropsConfig ? <p>Nullworx Drops uses Brevo to process your email address for occasional creative-coding updates. The signup triggers a confirmation email; you are added to the list only after confirming. Every newsletter includes an unsubscribe link. For email data access or deletion requests, contact <a href={`mailto:${dropsConfig.privacyEmail}`}>{dropsConfig.privacyEmail}</a>. The signup integration requests anonymised open/click tracking.</p> : <p>Newsletter collection is not active. No email address is collected by Nullworx until the subscription service is configured.</p>}<Link href="https://github.com/BikeshedStudios/nullworx">Source on GitHub ↗</Link></section></div></main>;}
