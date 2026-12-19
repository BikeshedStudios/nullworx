import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import siktPanel from "./assets/sikt-panel.webp";
import frameFixture from "./assets/frame-fixture.webp";
import { createPageMetadata } from "@/lib/discovery/metadata";
import type { CaseStudy, CaseStudyFigure } from "@/lib/studio/content";
import {
  AGENCY,
  BASELINE,
  CASE_STUDIES,
  CONTACT,
  HERO,
  METHOD,
  SERVICES,
  STUDIO_CONTACT,
  TRIAL,
  briefMailto,
} from "@/lib/studio/content";
import { THEMES, THEME_TERMS } from "@/lib/studio/themes";
import styles from "./studio.module.css";
import LiveStorefrontViewer from "./live-storefront-viewer";
import { STOREFRONT_DEMOS } from "./storefront-demos";

export const metadata: Metadata = createPageMetadata({
  title: "Shopify themes and Liquid development — Nullworx Studio",
  description:
    "Explore live SIGNAL, PRESS and STAPLE Shopify theme demos. Independent Shopify Liquid development, custom sections, mobile layout fixes and storefront QA in Sweden. Theme sales pending native qualification.",
  path: "/studio",
});

const FIGURES: Partial<Record<CaseStudyFigure["asset"], StaticImageData>> = {
  siktPanel,
  frameFixture,
};

function CaseFigure({ study }: { study: CaseStudy }) {
  const image = FIGURES[study.figure.asset];
  if (!image) return null;
  return (
    <figure className={styles.caseMedia}>
      <div className={`${styles.frame} ${study.figure.portrait ? styles.framePortrait : ""}`}>
        <Image
          src={image}
          width={study.figure.width}
          height={study.figure.height}
          alt={study.figure.alt}
          sizes="(max-width: 860px) 100vw, 46vw"
        />
      </div>
      <figcaption className={styles.caption}>{study.figure.caption}</figcaption>
    </figure>
  );
}

export default function StudioPage() {
  return (
    <main id="main" aria-label="Nullworx Studio portfolio" tabIndex={-1} className={styles.page}>
      <div className={styles.wrap}>
        <header className={styles.hero}>
          <p className={`eyebrow ${styles.heroEyebrow}`}>{HERO.eyebrow}</p>
          <div className={styles.heroGrid}>
            <h1 className={styles.heroTitle}>
              {HERO.title[0]}
              <br />
              <em>{HERO.title[1]}</em>
            </h1>
            <div className={styles.heroAside}>
              <p className={styles.heroLede}>{HERO.lede}</p>
              <div className={styles.actions}>
                <a className={`button ${styles.heroCta}`} href="#themes">
                  {HERO.cta} <span aria-hidden="true">↓</span>
                </a>
                <a className={`text-link ${styles.touchLink}`} href="#evidence">
                  {HERO.secondary} →
                </a>
              </div>
              <p className={styles.heroNote}>{HERO.note}</p>
            </div>
          </div>
          <section aria-label="Studio at a glance" className={styles.baseline}>
            {BASELINE.map((item) => (
              <div key={item.label} className={styles.baselineItem}>
                <p className={styles.baselineLabel}>{item.label}</p>
                <p className={styles.baselineValue}>{item.value}</p>
              </div>
            ))}
          </section>
        </header>

        <section id="themes" className={styles.section} aria-labelledby="themes-title">
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.sectionKicker}>01 / THEMES</p>
              <h2 id="themes-title" className={styles.sectionTitle}>
                Pick a direction.
                <br />
                <em>Keep the commerce.</em>
              </h2>
            </div>
            <p className={styles.sectionLede}>
              Each theme is a complete Shopify Online Store 2.0 storefront: Liquid, JSON
              sections and blocks, scoped CSS and vanilla JavaScript. Every package is built
              clean — no demo media, no demo product bindings and no app dependency.
            </p>
          </div>

          <LiveStorefrontViewer headingLevel={3} />

          <p className={styles.sectionLede}>Public source placeholders replace the private theme captures; the live storefront demonstrations remain available.</p>
          <div className={styles.themeGrid}>
            {THEMES.map((theme) => {
              const demoUrl = STOREFRONT_DEMOS.find((demo) => demo.name === theme.name.toUpperCase())?.url ?? theme.demoUrl;
              return (
              <article key={theme.id} className={styles.themeCard} aria-labelledby={`theme-${theme.id}`}>
                <div className={styles.themeMedia}>
                  <Image
                    src={theme.screenshot.src}
                    width={theme.screenshot.width}
                    height={theme.screenshot.height}
                    alt={theme.screenshot.alt}
                    sizes="(max-width: 860px) 100vw, 33vw"
                  />
                </div>
                <div className={styles.themeBody}>
                  <p className={styles.themeKicker}>
                    {theme.kicker} · {theme.category}
                  </p>
                  <h3 id={`theme-${theme.id}`} className={styles.themeName}>
                    {theme.name}
                  </h3>
                  <p className={styles.themeSummary}>{theme.summary}</p>
                  <ul className={styles.themeFeatures}>
                    {theme.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>

                  <details className={styles.themeGallery}>
                    <summary>Product, cart and mobile placeholders</summary>
                    <div className={styles.themeShots}>
                      <figure>
                        <Image
                          src={theme.productImage}
                          width={1440}
                          height={900}
                          alt={`Public placeholder for the ${theme.name} product page; the private demo capture is not included.`}
                          sizes="(max-width: 860px) 100vw, 16vw"
                        />
                        <figcaption>Product</figcaption>
                      </figure>
                      <figure>
                        <Image
                          src={theme.cartImage}
                          width={1440}
                          height={900}
                          alt={`Public placeholder for the ${theme.name} cart; the private demo capture is not included.`}
                          sizes="(max-width: 860px) 100vw, 16vw"
                        />
                        <figcaption>Cart</figcaption>
                      </figure>
                      <figure className={styles.themeShotMobile}>
                        <Image
                          src={theme.mobileImage}
                          width={390}
                          height={844}
                          alt={`Public placeholder for the ${theme.name} mobile storefront; the private demo capture is not included.`}
                          sizes="(max-width: 860px) 40vw, 8vw"
                        />
                        <figcaption>Mobile</figcaption>
                      </figure>
                    </div>
                  </details>

                  <details className={styles.themeDetails}>
                    <summary>Installation requirements</summary>
                    <ul>
                      {theme.requirements.map((requirement) => (
                        <li key={requirement}>{requirement}</li>
                      ))}
                    </ul>
                    <p>Package: {theme.packageName}</p>
                  </details>

                  <p className={styles.themeLinks}>
                    <a href={`/studio/themes/${theme.id}`}>Theme details</a>
                    <span aria-hidden="true">·</span>
                    <a href="/studio/docs">Documentation</a>
                    <span aria-hidden="true">·</span>
                    <a href="/studio/support">Support</a>
                    <span aria-hidden="true">·</span>
                    <a href="/studio/support">Licence</a>
                  </p>

                  <div className={styles.themeFoot}>
                    <p className={styles.themePrice}>
                      <strong>${theme.priceUsd}</strong>
                      <span>planned · one production store</span>
                    </p>
                    <div className={styles.themeActions}>
                      {demoUrl ? (
                        <a className={styles.themeDemo} href={demoUrl}>
                          Open demo <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <span className={styles.themePending}>
                          Native qualification in progress · not yet on sale
                        </span>
                      )}
                      <a className={`button ${styles.themeBuy}`} href={theme.purchaseUrl}>
                        Register interest
                      </a>
                    </div>
                  </div>
                </div>
              </article>
              );
            })}
          </div>

          <div className={styles.terms}>
            <div>
              <p className={styles.termsKicker}>COMMERCIAL TERMS</p>
              <h3 className={styles.termsTitle}>
                {THEME_TERMS.price} introductory.
                <br />
                <em>Sales open after qualification.</em>
              </h3>
              <p className={styles.termsText}>
                Planned one-time price, one production store per licence. No theme is on sale
                until it passes native Shopify qualification. The register-interest link opens a
                written availability reply; no payment is taken. Read the
                <a href="/studio/docs"> documentation</a> or the
                <a href="/studio/support"> support scope</a>.
              </p>
            </div>
            <ul className={styles.termsList}>
              <li>{THEME_TERMS.licence}</li>
              <li>{THEME_TERMS.updates}</li>
              <li>{THEME_TERMS.support}</li>
              <li>{THEME_TERMS.custom}</li>
              <li>{THEME_TERMS.media}</li>
              <li>{THEME_TERMS.tax}</li>
            </ul>
          </div>

          <div className={styles.siktBand}>
            <p className={styles.siktKicker}>SIKT / DJUP</p>
            <p className={styles.siktText}>
              <strong>Submitted to the Shopify Theme Store</strong> on 30 November 2026. Not
              approved, not published, with 0 purchases and 0 installs as of 4 December 2026.
              Djup is its second preset. No price or availability is claimed while the theme is
              in review.
            </p>
          </div>
        </section>

        <section id="services" className={styles.section} aria-labelledby="services-title">
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.sectionKicker}>02 / SERVICES</p>
              <h2 id="services-title" className={styles.sectionTitle}>
                What we take on —<br />
                <em>and nothing else.</em>
              </h2>
            </div>
            <p className={styles.sectionLede}>
              Four shapes of work. Each one is scoped, quoted and accepted in writing before it
              starts. If your problem does not fit one of these, we will say so instead of
              stretching it.
            </p>
          </div>

          <div className={styles.serviceGrid}>
            {SERVICES.map((service) => (
              <article key={service.id} className={styles.service}>
                <p className={styles.serviceKicker}>{service.kicker}</p>
                <h3 className={styles.serviceTitle}>{service.title}</h3>
                <p className={styles.serviceSummary}>{service.summary}</p>
                <ul className={styles.deliverables}>
                  {service.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className={styles.boundary}>{service.boundary}</p>
              </article>
            ))}
          </div>

          <div className={styles.trial}>
            <div>
              <p className={styles.trialKicker}>{TRIAL.kicker}</p>
              <h3 className={styles.agencyTitle}>{TRIAL.title}</h3>
              <p className={styles.agencyText}>{TRIAL.text}</p>
            </div>
            <a className={`text-link ${styles.touchLink}`} href={briefMailto("paid trial")}>
              {TRIAL.cta} →
            </a>
          </div>

          <div className={styles.agency}>
            <div>
              <h3 className={styles.agencyTitle}>{AGENCY.title}</h3>
              <p className={styles.agencyText}>{AGENCY.text}</p>
            </div>
            <a className={`text-link ${styles.touchLink}`} href={briefMailto("agency subcontracting")}>
              Ask about capacity →
            </a>
          </div>
        </section>

        <section id="evidence" className={styles.section} aria-labelledby="evidence-title">
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.sectionKicker}>03 / EVIDENCE</p>
              <h2 id="evidence-title" className={styles.sectionTitle}>
                Evidence,
                <br />
                <em>not adjectives.</em>
              </h2>
            </div>
            <p className={styles.sectionLede}>
              Independent commerce projects and internal prototypes. These are not commissioned client stores.
            </p>
          </div>

          <div className={styles.caseList}>
            {CASE_STUDIES.filter((study) => study.figure.asset !== "nullworxEffects").map((study) => (
              <article key={study.id} className={styles.caseStudy} aria-labelledby={`case-${study.id}`}>
                <CaseFigure study={study} />
                <div className={styles.caseBody}>
                  <div className={styles.caseMeta}>
                    <span className={styles.caseKicker}>{study.kicker}</span>
                    <span
                      className={`${styles.statusTag} ${
                        study.tone === "live" ? styles.statusLive : styles.statusFrozen
                      }`}
                    >
                      {study.status}
                    </span>
                  </div>
                  <h3 id={`case-${study.id}`} className={styles.caseTitle}>
                    {study.title} <span>{study.titleAccent}</span>
                  </h3>
                  <p className={styles.caseSummary}>{study.summary}</p>
                  <dl className={styles.evidenceList}>
                    {study.evidence.map((row) => (
                      <div key={row.label} className={styles.evidenceRow}>
                        <dt>{row.label}</dt>
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className={styles.limits}>
                    <span>Limits</span>
                    {study.limits}
                  </p>
                  {study.link ? (
                    <a
                      className={`text-link ${styles.touchLink} ${styles.caseLink}`}
                      href={study.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {study.link.label} ↗
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="method" className={styles.section} aria-labelledby="method-title">
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.sectionKicker}>04 / METHOD</p>
              <h2 id="method-title" className={styles.sectionTitle}>
                Small cycles.
                <br />
                <em>Written acceptance.</em>
              </h2>
            </div>
            <p className={styles.sectionLede}>
              The process is deliberately boring. It exists so that scope, evidence and payment
              are never the surprise.
            </p>
          </div>
          <ol className={styles.steps}>
            {METHOD.map((item) => (
              <li key={item.step} className={styles.step}>
                <span className={styles.stepNumber}>{item.step}</span>
                <h3 className={styles.stepTitle}>{item.title}</h3>
                <p className={styles.stepText}>{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-labelledby="note-title">
          <div className={styles.note}>
            <h2 id="note-title" className={styles.noteTitle}>
              Labels are part of the work.
            </h2>
            <p className={styles.noteText}>
              <strong>Sikt</strong> is submitted to the Shopify Theme Store and awaiting review.{" "}
              <strong>FRAME</strong> is an internal build, not a deployed app.{" "}
              The storefront demonstrations are interactive examples, not commissioned client stores.
            </p>
          </div>
        </section>

        <section id="contact" className={styles.contact} aria-labelledby="contact-title">
          <div className={styles.contactGrid}>
            <div>
              <p className={styles.sectionKicker}>{CONTACT.kicker}</p>
              <h2 id="contact-title" className={styles.contactTitle}>
                {CONTACT.title}
                <br />
                <em>{CONTACT.titleAccent}</em>
              </h2>
              <p className={styles.contactLede}>{CONTACT.lede}</p>
            </div>
            <div className={styles.contactPanel}>
              <p className={styles.contactLabel}>{CONTACT.cta}</p>
              <a className={styles.contactEmail} href={briefMailto()}>
                <span>{STUDIO_CONTACT.email}</span>
                <span aria-hidden="true">↗</span>
              </a>
              <ul className={styles.contactSteps}>
                {CONTACT.steps.map((step, index) => (
                  <li key={step}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {step}
                  </li>
                ))}
              </ul>
              <p className={styles.contactNote}>
                {CONTACT.note}
              </p>
            </div>
          </div>
        </section>

        <footer className={styles.foot}>
          <span>Bikeshed Studios · independent interface studio</span>
          <span>Available for bounded assignments</span>
          <a href={briefMailto()}>{STUDIO_CONTACT.email}</a>
        </footer>
      </div>
    </main>
  );
}
