import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/discovery/metadata";
import styles from "../info.module.css";

export const metadata: Metadata = createPageMetadata({
  title: "Theme documentation — SIGNAL, PRESS and STAPLE",
  description:
    "Installation requirements, setup order and metafields for the SIGNAL, PRESS and STAPLE Shopify themes, plus the support and licence destinations.",
  path: "/studio/docs",
});

const facets = [
  ["SIGNAL", "signal.*", "Specifications, compatibility, family and in-the-box fields. Missing values hide the block."],
  ["PRESS", "press.*", "Edition size on products; campaign code, accent and release date on collections."],
  ["STAPLE", "staple.*", "Flavour notes, origin, ingredients, prep guide and paired products. Missing values hide the block."],
];

export default function DocsPage() {
  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>COLLECTION 01 / DOCUMENTATION</p>
        <h1 className={styles.title}>
          Install it once. <em>Edit it yourself.</em>
        </h1>
        <p className={styles.lede}>
          Each purchase includes a START-HERE guide, an installation guide, a merchant guide, the
          metafield definitions, support information and the licence. This page is the short
          public version: requirements, setup order and the support destination.
        </p>

        <section className={styles.section}>
          <h2 className={styles.h2}>Requirements</h2>
          <ul className={styles.list}>
            <li>Shopify Online Store 2.0 — JSON templates, sections and blocks.</li>
            <li>No app is required. Search &amp; Discovery, subscription and review apps are optional merchant choices.</li>
            <li>English storefront interface copy; no translated locale files are bundled.</li>
            <li>Your own product photography, product copy, collections, navigation and policies.</li>
            <li>No Shopify Plus requirement, no Hydrogen or headless requirement, no custom checkout.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Setup order</h2>
          <ul className={styles.list}>
            <li>Upload the ZIP on Online Store → Themes and keep it unpublished.</li>
            <li>Create the collections your navigation needs and add products with at least one image.</li>
            <li>Create the optional metafields, then fill what you have. Blank values hide their blocks.</li>
            <li>Assign the main and footer menus in Navigation.</li>
            <li>Set the brand name, colour, images and section content in the theme editor.</li>
            <li>Test add-to-cart with JavaScript on and off, a variant change, a cart edit and a test checkout.</li>
            <li>Publish only after the review passes, and keep the previous theme as a rollback.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Metafields</h2>
          <table className={styles.table}>
            <thead>
              <tr><th>Theme</th><th>Namespace</th><th>What it drives</th></tr>
            </thead>
            <tbody>
              {facets.map(([theme, namespace, use]) => (
                <tr key={theme}><td>{theme}</td><td>{namespace}</td><td>{use}</td></tr>
              ))}
            </tbody>
          </table>
          <p className={styles.note}>
            The full definitions, types and examples are in the download. The theme never requires a
            metafield to render; absent data hides the related block rather than breaking the page.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Support and licence</h2>
          <p className={styles.body}>
            Installation and reproducible-defect support run for twelve months from purchase.
            Custom work is quoted separately. The licence covers one production Shopify store,
            permits customisation and prohibits resale or redistribution. See the <a href="/studio/support">support page</a> for what to send and the full scope.
          </p>
        </section>

        <footer className={styles.foot}>
          <span>Bikeshed Studios · Collection 01</span>
          <span><a href="/studio">Themes and licence</a> · <a href="/studio/support">Support</a></span>
        </footer>
      </div>
    </main>
  );
}
