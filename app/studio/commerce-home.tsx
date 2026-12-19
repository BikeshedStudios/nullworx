import Image from "next/image";
import { JsonLd } from "@/components/discovery/json-ld";
import { commerceStructuredData } from "@/lib/discovery/commerce-structured";
import LiveStorefrontViewer from "./live-storefront-viewer";
import signal from "./assets/signal-home-public.webp";
import press from "./assets/press-home-public.webp";
import staple from "./assets/staple-home-public.webp";
import styles from "./studio.module.css";
import { STOREFRONT_DEMOS } from "./storefront-demos";

const themes = [
  { name: "SIGNAL", category: "Audio equipment & electronics", image: signal, url: STOREFRONT_DEMOS[0].url, text: "Technical product presentation with interactive galleries, alternate views and product specifications." },
  { name: "PRESS", category: "Fashion & editorial brands", image: press, url: STOREFRONT_DEMOS[1].url, text: "Editorial collections and campaign-to-product imagery with interactive product presentation." },
  { name: "STAPLE", category: "Food & lifestyle", image: staple, url: STOREFRONT_DEMOS[2].url, text: "Product discovery with swipeable galleries, variant selection and responsive shopping interactions." },
];

export default function CommerceHome() {
  return (
    <main id="main" aria-label="Nullworx Studio homepage" tabIndex={-1} className={styles.page}>
      <div className={styles.wrap}>
        <JsonLd data={commerceStructuredData()} />
        <header className={styles.commerceHero}>
          <p className={styles.sectionKicker}>NULLWORX STUDIO · SWEDEN</p>
          <h1 className={styles.commerceTitle}>Distinctive Shopify themes. <em>Custom storefront development.</em></h1>
          <p className={styles.heroLede}>Explore three interactive Shopify storefront demonstrations, or hire an independent developer for Liquid sections, theme customization, mobile fixes and technical QA.</p>
          <div className={styles.actions}>
            <a className={`button ${styles.heroCta}`} href="#live-storefronts">Explore live themes</a>
            <a className={`text-link ${styles.touchLink}`} href="/studio#contact">Discuss a paid project ↗</a>
          </div>
        </header>
        <LiveStorefrontViewer />
        <section className={styles.section} aria-labelledby="collection-heading">
          <div className={styles.sectionHead}>
            <div><p className={styles.sectionKicker}>COLLECTION 01</p><h2 id="collection-heading" className={styles.sectionTitle}>Three storefront directions.</h2></div>
            <p className={styles.sectionLede}>Independent Shopify Online Store 2.0 theme projects. Explore the demos now; theme sales are pending native qualification.</p>
          </div>
          <div className={styles.themeGrid}>
            {themes.map((theme) => <article key={theme.name} className={styles.themeCard}>
              <div className={styles.themeMedia}><Image src={theme.image} alt={`${theme.name} Shopify storefront public placeholder; private demo capture is not included`} sizes="(max-width: 860px) 100vw, 33vw" /></div>
              <div className={styles.themeBody}><p className={styles.themeKicker}>{theme.category}</p><h3 className={styles.themeName}>{theme.name}</h3><p className={styles.themeSummary}>{theme.text}</p><a className="text-link" href={`/studio/themes/${theme.name.toLowerCase()}`}>Theme details →</a><a className={styles.themeDemo} href={theme.url}>Open full demo ↗</a></div>
            </article>)}
          </div>
          <p className={styles.commerceMore}>Public source placeholders replace the private theme captures; the live storefront demonstrations remain available.</p>
          <p className={styles.commerceMore}><a className="text-link" href="/studio#themes">Theme details, planned pricing and availability →</a></p>
        </section>
        <section id="services" className={styles.section} aria-labelledby="service-heading">
          <div className={styles.sectionHead}><div><p className={styles.sectionKicker}>FREELANCE DEVELOPMENT</p><h2 id="service-heading" className={styles.sectionTitle}>Need a Shopify developer?</h2></div><p className={styles.sectionLede}>Available for defined paid assignments for merchants and agencies. Scope, quote and acceptance agreed before work starts.</p></div>
          <div className={styles.serviceGrid}>
            {[
              ["Custom Liquid sections", "Merchant-editable sections for product and collection pages."],
              ["Theme customization", "Responsive CSS, product layout adjustments and existing theme modifications."],
              ["Storefront troubleshooting", "Reproduce and diagnose layout, variant and cart issues."],
              ["Technical QA", "Cross-device checks and documented, testable fixes for existing storefronts."],
            ].map(([title, description]) => <article key={title} className={styles.service}><h3 className={styles.serviceTitle}>{title}</h3><p className={styles.serviceSummary}>{description}</p></article>)}
          </div>
          <p className={styles.commerceMore}><a className="button" href="/studio#contact">Discuss your project</a> <a className="text-link" href="/studio/services">Service details →</a></p>
        </section>
        <section className={styles.section} aria-labelledby="faq-heading"><h2 id="faq-heading" className={styles.sectionTitle}>About the themes and services</h2><div className={styles.commerceFaq}>
          <h3>Can I try the Shopify themes before purchasing?</h3><p>Yes. The public demonstrations are interactive, with simulated checkout. Theme sales are not yet open.</p>
          <h3>Can you customize my existing Shopify theme?</h3><p>Yes. Nullworx takes on scoped Liquid section builds, responsive layout fixes, storefront modifications and technical QA.</p>
          <h3>Where are you based?</h3><p>Nullworx is an independent developer studio in Sweden, working remotely with merchants and agencies in English or Swedish.</p>
          <p><a href="/studio/docs">Theme documentation</a> · <a href="/studio/support">Support and licence</a> · <a href="/studio#contact">Contact</a></p>
        </div></section>
      </div>
    </main>
  );
}
